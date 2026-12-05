package com.zivwa.agristore;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.cloud.firestore.*;
import com.google.cloud.storage.Bucket;
import com.google.firebase.*;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.cloud.StorageClient;
import java.util.concurrent.TimeUnit;

/** One-time Firebase checks and maintenance commands. */
public final class FirebaseCheck {
 public static void createStorageFolders() throws Exception {
  String project=System.getenv().getOrDefault("FIREBASE_PROJECT_ID","agristore-dev");
  String database=System.getenv().getOrDefault("FIRESTORE_DATABASE_ID","default");
  String store=System.getenv().getOrDefault("FIRESTORE_STORE","storefront-v2");
  String bucketName=System.getenv().getOrDefault("FIREBASE_STORAGE_BUCKET","agristore-dev");
  GoogleCredentials credentials=GoogleCredentials.getApplicationDefault();
  FirebaseApp app=FirebaseApp.initializeApp(FirebaseOptions.builder().setCredentials(credentials).setProjectId(project).setStorageBucket(bucketName).build());
  try(Firestore db=FirestoreOptions.newBuilder().setProjectId(project).setDatabaseId(database).setCredentials(credentials).build().getService()){
   var bucket=StorageClient.getInstance(app).bucket();
   java.util.Set<String> folders=new java.util.TreeSet<>();
   folders.addAll(java.util.List.of("Categories/","Pest control/","Complete Crop Kit/","Store/","Organic and Natural Farming Kit/","Nutrient Management/"));
   for(String name:java.util.List.of("Seeds","Insecticides","Fungicides","Herbicides","Growth Promoters","Nutrients","N.P.K"))folders.add("Categories/"+name+"/");
   java.util.Map<String,String> crops=java.util.Map.of("chilly","Chilly","cotton","Cotton","maize","Maize","rice","Rice","wheat","Wheat");
   for(String name:crops.values())folders.add("Pest control/"+name+"/");
   for(String name:java.util.List.of("Rice","Wheat","Maize","Cotton","Sugarcane","Groundnut"))folders.add("Complete Crop Kit/"+name+"/");
   var pests=db.collection("agristoreStores").document(store).collection("pests").get().get(20,TimeUnit.SECONDS).getDocuments();
   for(var row:pests){
    if(!(row.get("value") instanceof java.util.Map<?,?> pest))continue;
    Object rawName=pest.get("name");
    String name=rawName==null?"":String.valueOf(rawName).trim().replace('/','-').replace('\\','-');
    if(name.isBlank())continue;
    if(pest.get("cropIds") instanceof java.util.List<?> cropIds)for(Object id:cropIds){
     String crop=crops.get(String.valueOf(id));
     if(crop!=null)folders.add("Pest control/"+crop+"/"+name+"/");
    }
   }
   int created=0;
   for(String folder:folders)if(bucket.get(folder)==null){bucket.create(folder,new byte[0],"application/x-directory");created++;}
   System.out.println("STORAGE FOLDERS: "+folders.size()+" ready in gs://"+bucketName+" ("+created+" created)");
  }finally{app.delete();}
 }
 public static void auditProducts() throws Exception {
  String project=System.getenv().getOrDefault("FIREBASE_PROJECT_ID","agristore-dev");
  String database=System.getenv().getOrDefault("FIRESTORE_DATABASE_ID","default");
  String store=System.getenv().getOrDefault("FIRESTORE_STORE","storefront-v2");
  GoogleCredentials credentials=GoogleCredentials.getApplicationDefault();
  try(Firestore db=FirestoreOptions.newBuilder().setProjectId(project).setDatabaseId(database).setCredentials(credentials).build().getService()){
   var rows=db.collection("agristoreStores").document(store).collection("products").get().get(20,TimeUnit.SECONDS).getDocuments();
   System.out.println("PRODUCT AUDIT: "+rows.size()+" Firestore records");
   for(var row:rows){
    Object value=row.get("value");
    if(value instanceof java.util.Map<?,?> product)
     System.out.println("PRODUCT: "+row.getString("key")+" | "+product.get("sku")+" | "+product.get("name")+" | "+product.get("brand"));
   }
  }
 }
 public static void run() throws Exception {
  String project=System.getenv().getOrDefault("FIREBASE_PROJECT_ID","agristore-dev");
  String database=System.getenv().getOrDefault("FIRESTORE_DATABASE_ID","default");
  String bucketName=System.getenv().getOrDefault("FIREBASE_STORAGE_BUCKET","agristore-dev");
  GoogleCredentials credentials=GoogleCredentials.getApplicationDefault();
  FirebaseApp app=FirebaseApp.initializeApp(FirebaseOptions.builder().setCredentials(credentials).setProjectId(project).setStorageBucket(bucketName).build());
  try(Firestore db=FirestoreOptions.newBuilder().setProjectId(project).setDatabaseId(database).setCredentials(credentials).build().getService()){
   db.collection("agristoreStores").document(System.getenv().getOrDefault("FIRESTORE_STORE","storefront-v2")).get().get(20,TimeUnit.SECONDS);
   System.out.println("CHECK: Firestore read access OK (project="+project+", database="+database+")");
   FirebaseAuth.getInstance(app).listUsers(null,1);
   System.out.println("CHECK: Firebase Authentication Admin access OK");
   Bucket bucket=StorageClient.getInstance(app).bucket();
   bucket.get("media/"+java.util.UUID.randomUUID()+".png");
   System.out.println("CHECK: Firebase Storage read access OK (bucket="+bucketName+")");
   System.out.println("CHECK: No server started; no Firebase data written.");
  }finally{app.delete();}
 }
}
