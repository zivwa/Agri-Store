package com.zivwa.agristore;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.Firestore;
import com.google.cloud.firestore.FirestoreOptions;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.ListUsersPage;
import com.google.firebase.auth.UserRecord;
import com.zivwa.agristore.persistence.CloudPersistence;
import java.util.Map;

/** Explicit operator action; removes only a verified administrator account. */
public final class FirebaseAdminRemoval {
  private FirebaseAdminRemoval() {}

  private static boolean isAdmin(UserRecord user) {
    return user.getCustomClaims() != null && Boolean.TRUE.equals(user.getCustomClaims().get("admin"));
  }

  @SuppressWarnings("unchecked")
  public static void remove(String requestedEmail) throws Exception {
    if (requestedEmail == null || requestedEmail.isBlank()) {
      throw new IllegalArgumentException("Provide an administrator email address");
    }
    String email = requestedEmail.trim();
    String project = System.getenv().getOrDefault("FIREBASE_PROJECT_ID", "agristore-dev");
    String databaseId = System.getenv().getOrDefault("FIRESTORE_DATABASE_ID", "default");
    String storeId = System.getenv().getOrDefault("FIRESTORE_STORE", "storefront-v2");
    GoogleCredentials credentials = GoogleCredentials.getApplicationDefault();
    FirebaseApp app = FirebaseApp.initializeApp(
        FirebaseOptions.builder().setCredentials(credentials).setProjectId(project).build());
    Firestore db = FirestoreOptions.newBuilder()
        .setProjectId(project).setDatabaseId(databaseId).setCredentials(credentials).build().getService();
    try {
      FirebaseAuth auth = FirebaseAuth.getInstance(app);
      UserRecord target = auth.getUserByEmail(email);
      if (!email.equalsIgnoreCase(target.getEmail())) throw new IllegalStateException("Firebase returned a different account");
      CloudPersistence persistence = new CloudPersistence(db, new ObjectMapper(), storeId);
      Map<String, Object> state = persistence.load();
      Map<String, Object> users = (Map<String, Object>) state.get("users");
      Object profile = users.get(target.getUid());
      boolean profileAdmin = profile instanceof Map<?, ?> p
          && email.equalsIgnoreCase(String.valueOf(p.get("email")))
          && "ADMIN".equals(String.valueOf(p.get("role")));
      if (!profileAdmin && !isAdmin(target)) throw new IllegalStateException("The specified account is not an administrator");
      long otherAdmins = 0;
      ListUsersPage page = auth.listUsers(null, 1000);
      while (page != null) {
        for (UserRecord user : page.getValues()) {
          if (!target.getUid().equals(user.getUid()) && isAdmin(user)) {
            otherAdmins++;
          }
        }
        page = page.getNextPage();
      }
      long otherProfileAdmins = users.entrySet().stream()
          .filter(entry -> !target.getUid().equals(entry.getKey()))
          .filter(entry -> entry.getValue() instanceof Map<?, ?> p && "ADMIN".equals(String.valueOf(p.get("role"))))
          .count();
      if (otherAdmins == 0 && otherProfileAdmins == 0) throw new IllegalStateException("Refusing to remove the last administrator account");

      auth.revokeRefreshTokens(target.getUid());
      auth.deleteUser(target.getUid());
      users.remove(target.getUid());
      ((Map<String, Object>) state.get("addresses")).remove(target.getUid());
      ((Map<String, Object>) state.get("carts")).remove(target.getUid());
      persistence.save(state);
      System.out.println("Removed administrator account: " + email);
    } finally {
      db.close();
      app.delete();
    }
  }
}
