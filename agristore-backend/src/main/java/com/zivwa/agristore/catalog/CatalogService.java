package com.zivwa.agristore.catalog;
import com.google.cloud.firestore.*;
import com.google.api.core.ApiFuture;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.concurrent.*;
import static com.zivwa.agristore.catalog.Models.*;
@Service
public class CatalogService {
 private final ObjectProvider<Firestore> database;private final String mode;
 private final Map<String,Category> categories=new ConcurrentHashMap<>();private final Map<String,Product> products=new ConcurrentHashMap<>();
 public CatalogService(ObjectProvider<Firestore> database,@Value("${app.catalog-source:local}") String mode){
  this.database=database;this.mode=mode;
  categories.put("pest-control",new Category("pest-control","Pest Control","pest-control",true,1,"Pest control products"));
  categories.put("nutrients",new Category("nutrients","Nutrients","nutrients",true,2,"Crop nutrients"));
  categories.put("products",new Category("products","Products","products",true,3,"Store products"));
  categories.put("crop-kits",new Category("crop-kits","Crop Kit","crop-kits",true,4,"Complete crop kits"));
  categories.put("pest-fungal-control",new Category("pest-fungal-control","Pest / Fungal Control","pest-fungal-control",true,5,"Pest and fungal control"));
  categories.put("organic-natural",new Category("organic-natural","Organic & Natural Farming","organic-natural",true,6,"Organic and natural farming"));
  String[][] storefront = {
   {"seeds","Seeds","category-seeds.jpeg"},
   {"insecticides","Insecticides","category-insecticides.jpeg"},
   {"fungicides","Fungicides","category-fungicides.jpeg"},
   {"herbicides","Herbicides","category-herbicides.jpeg"},
   {"growth-promoters","Growth Promoters","organic-kit/bio-fertiliser.png"},
   {"nutrients","Nutrients","category-nutrients.jpeg"},
   {"npk","N.P.K","category-npk.jpeg"}
  };
  int order = 0;
  for (String[] row : storefront) {
   categories.put(row[0], new Category(row[0], row[1], row[0], true, order++, "Storefront category"));
  }
 }
 public synchronized void restoreSnapshot(List<Category> categoryRows,List<Product> productRows){
  if(firestoreMode())throw new IllegalStateException("Use local catalogue source with firebase-commerce persistence");
  categories.clear();for(Category category:categoryRows)categories.put(category.id(),category);
  products.clear();for(Product product:productRows)products.put(product.id(),product);
 } public boolean firestoreMode(){return mode.equalsIgnoreCase("firestore");}
 private Firestore db(){Firestore f=database.getIfAvailable();if(f==null)throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firebase/Firestore not configured");return f;}
 private <T> T waitFor(ApiFuture<T> result){try{return result.get(15,TimeUnit.SECONDS);}catch(Exception e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firestore operation failed. Check server logs.",e);}}
 private String str(Map<String,Object> m,String key,String def){Object x=m.get(key);return x==null?def:String.valueOf(x);}
 private boolean bool(Map<String,Object> m,String key,boolean def){Object x=m.get(key);return x instanceof Boolean b?b:def;}
 private int integer(Map<String,Object> m,String key,int def){Object x=m.get(key);return x instanceof Number n?n.intValue():def;}
 private long lng(Map<String,Object> m,String key,long def){Object x=m.get(key);return x instanceof Number n?n.longValue():def;}
 private List<String> strings(Map<String,Object> m,String key){Object x=m.get(key);if(!(x instanceof List<?> l))return List.of();return l.stream().filter(v->v instanceof String).map(v->(String)v).toList();}
 private Category category(String id,Map<String,Object> m){return new Category(id,str(m,"name",id),str(m,"slug",id),bool(m,"active",true),integer(m,"sortOrder",0),str(m,"description",""));}
 private <T> List<T> records(Map<String,Object> m,String key,Class<T> type){Object value=m.get(key);if(!(value instanceof List<?> list))return List.of();com.fasterxml.jackson.databind.ObjectMapper mapper=new com.fasterxml.jackson.databind.ObjectMapper();return list.stream().map(row->mapper.convertValue(row,type)).toList();}
 private Product product(String id,Map<String,Object> m,int stock){return new Product(id,str(m,"sku",id),str(m,"name",id),str(m,"description",""),str(m,"brand",""),lng(m,"pricePaise",0),str(m,"currency","INR"),stock,bool(m,"active",true),strings(m,"categoryIds"),strings(m,"imageUrls"),strings(m,"cropTags"),strings(m,"nutrientTags"),
  str(m,"slug",id),str(m,"mainSection",""),str(m,"subCategory",""),str(m,"technicalContent",""),str(m,"classification",""),str(m,"toxicity",""),records(m,"variants",Variant.class),records(m,"benefits",TextItem.class),records(m,"dosages",Dosage.class),records(m,"sprayTimes",TextItem.class),records(m,"precautions",TextItem.class),strings(m,"pestIds"),bool(m,"featured",false),strings(m,"seasonTags"),strings(m,"offerSections"),m.get("details")==null?null:new com.fasterxml.jackson.databind.ObjectMapper().convertValue(m.get("details"),ProductDetails.class));}
 private int stock(String id){DocumentSnapshot s=waitFor(db().collection("inventory").document(id).get());if(!s.exists())return 0;Long a=s.getLong("onHand"),r=s.getLong("reserved");return (int)Math.max(0,(a==null?0:a)-(r==null?0:r));}
 public List<Category> categories(boolean admin){
  List<Category> out=new ArrayList<>();if(firestoreMode()){for(DocumentSnapshot d:waitFor(db().collection("categories").get()).getDocuments())out.add(category(d.getId(),d.getData()==null?Map.of():d.getData()));}else out.addAll(categories.values());
  return out.stream().filter(c->admin||c.active()).sorted(Comparator.comparingInt(Category::sortOrder)).toList();
 }
 public List<Product> products(boolean admin){
  List<Product> out=new ArrayList<>();if(firestoreMode()){for(DocumentSnapshot d:waitFor(db().collection("products").get()).getDocuments())out.add(product(d.getId(),d.getData()==null?Map.of():d.getData(),stock(d.getId())));}else out.addAll(products.values());
  return out.stream().filter(p->admin||p.active()).sorted(Comparator.comparing(Product::name)).toList();
 }
 public Product detail(String id,boolean admin){return products(admin).stream().filter(p->p.id().equals(id)).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));}
 public ProductPage page(String query,String categoryId,String cursor,int limit){
  return page(query,categoryId,null,cursor,limit);
 }
 public ProductPage page(String query,String categoryId,String subCategory,String cursor,int limit){
  if(limit<1||limit>50)throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"limit must be 1 to 50");
  List<Product> matched=products(false).stream().filter(p->categoryId==null||categoryId.isBlank()||p.categoryIds().contains(categoryId)).filter(p->subCategory==null||subCategory.isBlank()||subCategory.equals(p.subCategory())).filter(p->query==null||query.isBlank()||(p.name()+" "+p.sku()+" "+p.description()+" "+p.brand()+" "+String.join(" ",p.categoryIds())+" "+String.join(" ",p.cropTags())+" "+String.join(" ",p.nutrientTags())).toLowerCase().contains(query.toLowerCase())).toList();
  int offset=0;try{if(cursor!=null&&!cursor.isBlank())offset=Integer.parseInt(cursor);}catch(NumberFormatException e){throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid cursor");}
  if(offset<0||offset>matched.size())throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid cursor");int end=Math.min(matched.size(),offset+limit);
  return new ProductPage(matched.subList(offset,end),end<matched.size()?String.valueOf(end):null);
 }
 private Map<String,Object> categoryData(Category c){Map<String,Object> m=new HashMap<>();m.put("name",c.name());m.put("slug",c.slug());m.put("active",c.active());m.put("sortOrder",c.sortOrder());m.put("description",c.description());return m;}
 private Map<String,Object> productData(Product p){Map<String,Object> m=new HashMap<>();m.put("sku",p.sku());m.put("name",p.name());m.put("description",p.description());m.put("brand",p.brand());m.put("pricePaise",p.pricePaise());m.put("currency","INR");m.put("active",p.active());m.put("categoryIds",p.categoryIds());m.put("imageUrls",p.imageUrls());m.put("cropTags",p.cropTags());m.put("nutrientTags",p.nutrientTags());m.put("slug",p.slug());m.put("mainSection",p.mainSection());m.put("subCategory",p.subCategory());m.put("technicalContent",p.technicalContent());m.put("classification",p.classification());m.put("toxicity",p.toxicity());m.put("variants",p.variants());m.put("benefits",p.benefits());m.put("dosages",p.dosages());m.put("sprayTimes",p.sprayTimes());m.put("precautions",p.precautions());m.put("pestIds",p.pestIds());m.put("featured",p.featured());m.put("details",new com.fasterxml.jackson.databind.ObjectMapper().convertValue(p.details(),Map.class));return m;}
 public Category saveCategory(String id,Category value){String key=id==null||id.isBlank()?value.slug():id;if(!key.matches("[a-z0-9-]{2,80}"))throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid category slug");Category c=new Category(key,value.name(),key,value.active(),value.sortOrder(),value.description());if(firestoreMode())waitFor(db().collection("categories").document(key).set(categoryData(c)));else categories.put(key,c);return c;}
 public void deleteCategory(String id){boolean used=products(true).stream().anyMatch(p->p.categoryIds().contains(id));if(used)throw new ResponseStatusException(HttpStatus.CONFLICT,"Category is assigned to products");if(firestoreMode())waitFor(db().collection("categories").document(id).delete());else categories.remove(id);}
 public Product saveProduct(String id,Product p){
  if(p.name()==null||p.name().isBlank()||p.sku()==null||p.sku().isBlank()||p.pricePaise()<0)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Name, SKU and nonnegative price are required");
  if(p.categoryIds()==null||p.imageUrls()==null)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Category and images arrays required");
  for(String c:p.categoryIds())if(categories(true).stream().noneMatch(v->v.id().equals(c)))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Unknown category "+c);
  for(String url:p.imageUrls())if(!url.startsWith("https://") && !url.startsWith("/api/v1/media/") && !( !firestoreMode() && (url.startsWith("/demo-products/") || url.startsWith("/images/") || url.matches("/assets/[a-zA-Z0-9_-]+[.]webp")) ))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Image URLs must use HTTPS or uploaded media");
  if(p.imageUrls().size()>12||p.description()!=null&&p.description().length()>12000||p.variants().size()>20)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Product content exceeds limits");
  if(p.classification()!=null&&!p.classification().isBlank()&&!List.of("Chemical","Organic","Bio").contains(p.classification()))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Invalid classification");
  if(p.toxicity()!=null&&!p.toxicity().isBlank()&&!List.of("Green","Blue","Yellow","Red").contains(p.toxicity()))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Invalid toxicity label");
  if(p.mainSection()!=null&&!p.mainSection().isBlank()&&!List.of("categories","pest","kits","store","npk-store","store-seeds","organic","nutrients").contains(p.mainSection()))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Invalid product section");
  if(p.variants().stream().mapToLong(Variant::stock).sum()>1000000)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Stock exceeds limit");
  for(Variant v:p.variants())if(v.sku()==null||v.sku().isBlank()||v.packSize()==null||v.packSize().isBlank()||v.pricePaise()<0||v.mrpPaise()<v.pricePaise()||v.stock()<0)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Invalid product variant");
  if(p.variants().stream().map(Variant::sku).distinct().count()!=p.variants().size())throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Variant SKUs must be unique");
  validateDetails(p.details());
  String slug=p.slug()==null||p.slug().isBlank()?p.name().toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+","-").replaceAll("^-|-$",""):p.slug();
  if(!slug.matches("[a-z0-9][a-z0-9-]{1,100}"))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Invalid product slug");
  String key=id==null||id.isBlank()?UUID.randomUUID().toString():id;int current=0;try{current=detail(key,true).availableStock();}catch(ResponseStatusException e){if(e.getStatusCode().value()!=404)throw e;}
  if(products(true).stream().anyMatch(existing->!existing.id().equals(key)&&slug.equals(existing.slug())))throw new ResponseStatusException(HttpStatus.CONFLICT,"Product slug already exists");
  long price=p.variants().isEmpty()?p.pricePaise():p.variants().stream().mapToLong(Variant::pricePaise).min().orElse(p.pricePaise());
  int stock=p.variants().isEmpty()?current:p.variants().stream().mapToInt(Variant::stock).sum();
  Product saved=new Product(key,p.sku(),p.name(),p.description(),p.brand(),price,"INR",stock,p.active(),p.categoryIds(),p.imageUrls(),p.cropTags(),p.nutrientTags(),slug,p.mainSection(),p.subCategory(),p.technicalContent(),p.classification(),p.toxicity(),p.variants(),p.benefits(),p.dosages(),p.sprayTimes(),p.precautions(),p.pestIds(),p.featured(),p.seasonTags(),p.offerSections(),p.details());
  if(firestoreMode())waitFor(db().collection("products").document(key).set(productData(saved)));else products.put(key,saved);return saved;
 }
 public void deactivate(String id){Product p=detail(id,true);saveProduct(id,p.withActive(false));}
 public void deleteProduct(String id){detail(id,true);if(firestoreMode()){WriteBatch batch=db().batch();batch.delete(db().collection("products").document(id));batch.delete(db().collection("inventory").document(id));waitFor(batch.commit());}else products.remove(id);}
 public Product updateStock(String id,int amount){if(amount<0)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Stock cannot be negative");Product p=detail(id,true);if(firestoreMode()){
  DocumentReference ref=db().collection("inventory").document(id);waitFor(db().runTransaction(tx->{DocumentSnapshot d=tx.get(ref).get();long reserved=d.exists()&&d.getLong("reserved")!=null?d.getLong("reserved"):0;tx.set(ref,Map.of("onHand",(long)amount+reserved,"reserved",reserved));return true;}));
  return detail(id,true);
  }Product updated=p.withStock(amount);products.put(id,updated);return updated;
 }
 public Product bySlug(String slug){return products(false).stream().filter(p->slug.equals(p.slug())||slug.equals(p.id())).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found"));}
 public List<Product> matching(String category,String subCategory,String crop,String pest){return products(false).stream().filter(p->category==null||category.isBlank()||p.categoryIds().contains(category)).filter(p->subCategory==null||subCategory.isBlank()||subCategory.equals(p.subCategory())).filter(p->crop==null||crop.isBlank()||p.cropTags().contains(crop)).filter(p->pest==null||pest.isBlank()||p.pestIds().contains(pest)).toList();}
 private void validateDetails(ProductDetails details) {
  if (details == null) return;
  for (String url : Arrays.asList(details.videoUrl(), details.labelUrl())) {
   if (url == null || url.isBlank()) continue;
   try {
    var parsed = java.net.URI.create(url);
    if (!"https".equalsIgnoreCase(parsed.getScheme()) || parsed.getHost() == null || url.length() > 2048)
     throw new IllegalArgumentException();
   } catch (IllegalArgumentException e) {
    throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Use valid HTTPS links for the product video and label");
   }
  }
  for (var rows : List.of(details.passport(), details.faqs())) {
   if (rows.size() > 30 || rows.stream().anyMatch(row ->
    row.heading() == null || row.heading().isBlank() || row.heading().length() > 200 ||
    row.description() == null || row.description().isBlank() || row.description().length() > 4000))
    throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Complete each passport or FAQ row within the field limits");
  }
  var table = details.dosageTable();
  if (!table.isEmpty()) {
   var headings = table.get(0) == null ? null : table.get(0).cells();
   int columns = headings == null ? 0 : headings.size();
   if (table.size() < 2 || table.size() > 31 || columns < 2 || columns > 8 ||
    headings.stream().anyMatch(cell -> cell == null || cell.isBlank()) ||
    table.stream().anyMatch(row -> row == null || row.cells() == null || row.cells().size() != columns ||
     row.cells().stream().anyMatch(cell -> cell == null || cell.length() > 200))) {
    throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Use a dosage table with 2 to 8 columns and 1 to 30 data rows");
   }
  }
  if (Arrays.asList(details.tagline(), details.howItWorks(), details.application(), details.dosageGuidance(), details.cropSuitability())
    .stream().anyMatch(value -> value != null && value.length() > 4000))
   throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY, "Product detail fields are limited to 4,000 characters");
 }
 public String cartKey(String id,String sku){Product p=detail(id,false);if(p.variants().isEmpty())return id;if(sku==null||sku.isBlank())throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose a pack size");if(p.variants().stream().noneMatch(v->v.sku().equals(sku)))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Unknown pack size");return id+"::"+sku;}
 public Product cartProduct(String key,boolean admin){int marker=key.lastIndexOf("::");if(marker<0){Product p=detail(key,admin);if(p.variants().isEmpty())return p;return variantView(key,p,p.variants().get(0));}Product p=detail(key.substring(0,marker),admin);String sku=key.substring(marker+2);Variant v=p.variants().stream().filter(row->row.sku().equals(sku)).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Pack size unavailable"));return variantView(key,p,v);}
 private Product variantView(String key,Product p,Variant v){return new Product(key,v.sku(),p.name()+" · "+v.packSize(),p.description(),p.brand(),v.pricePaise(),p.currency(),v.stock(),p.active(),p.categoryIds(),p.imageUrls(),p.cropTags(),p.nutrientTags(),p.slug(),p.mainSection(),p.subCategory(),p.technicalContent(),p.classification(),p.toxicity(),List.of(),p.benefits(),p.dosages(),p.sprayTimes(),p.precautions(),p.pestIds(),p.featured(),p.seasonTags(),p.offerSections(),p.details());}
 public Product updateCartStock(String key,int amount){int marker=key.lastIndexOf("::");if(marker<0){Product p=detail(key,true);if(p.variants().isEmpty())return updateStock(key,amount);return updateCartStock(key+"::"+p.variants().get(0).sku(),amount);}if(amount<0)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Stock cannot be negative");String id=key.substring(0,marker),sku=key.substring(marker+2);Product p=detail(id,true);List<Variant> variants=p.variants().stream().map(v->v.sku().equals(sku)?new Variant(v.sku(),v.packSize(),v.mrpPaise(),v.pricePaise(),amount):v).toList();if(variants.stream().noneMatch(v->v.sku().equals(sku)))throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Pack size unavailable");Product updated=new Product(p.id(),p.sku(),p.name(),p.description(),p.brand(),p.pricePaise(),p.currency(),p.availableStock(),p.active(),p.categoryIds(),p.imageUrls(),p.cropTags(),p.nutrientTags(),p.slug(),p.mainSection(),p.subCategory(),p.technicalContent(),p.classification(),p.toxicity(),variants,p.benefits(),p.dosages(),p.sprayTimes(),p.precautions(),p.pestIds(),p.featured(),p.seasonTags(),p.offerSections(),p.details());return saveProduct(id,updated);}
}
