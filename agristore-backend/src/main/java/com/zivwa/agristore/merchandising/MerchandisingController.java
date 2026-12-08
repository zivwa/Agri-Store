package com.zivwa.agristore.merchandising;

import com.zivwa.agristore.persistence.LocalStore;

import com.zivwa.agristore.catalog.Models;

import com.zivwa.agristore.catalog.CatalogService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController @RequestMapping("/api/v1")
@ConditionalOnExpression("'${app.auth-mode:local}' == 'local' or '${app.auth-mode:local}' == 'firebase-commerce'")
public class MerchandisingController {
    private final LocalStore store;
    private final CatalogService catalog;

    public MerchandisingController(LocalStore store, CatalogService catalog) {
        this.store = store;
        this.catalog = catalog;
    }

 public record CropStage(String id,String name,String imageUrl,int days){}
 public record Crop(String id,String name,String slug,String imageUrl,String description,List<CropStage> stages){}
 public record Pest(String id,String name,String slug,String imageUrl,String description,String symptoms,List<String> cropIds,String kind){}
 private String slug(String value){if(value==null||!value.matches("[a-z0-9][a-z0-9-]{1,79}"))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Use a lowercase URL slug");return value;}
 private void image(String url){if(url!=null&&!url.isBlank()&&!url.startsWith("https://")&&!url.startsWith("/api/v1/media/")&&!url.startsWith("/images/")&&!url.matches("/assets/[a-zA-Z0-9_-]+[.](webp|png|jpg|jpeg)"))throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Use an uploaded image or HTTPS URL");}
 private <T> List<T> rows(String group,Class<T> type){synchronized(store){return store.map(group).values().stream().map(v->store.mapper.convertValue(v,type)).toList();}}
 @GetMapping("/crops") public List<Crop> crops(){return rows("crops",Crop.class).stream().sorted(Comparator.comparing(Crop::name)).toList();}
 @GetMapping("/crops/{slug}") public Crop crop(@PathVariable String slug){return crops().stream().filter(c->c.slug().equals(slug)).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Crop not found"));}
 @GetMapping("/crops/{slug}/pests") public List<Pest> cropPests(@PathVariable String slug){crop(slug);return pests().stream().filter(p->p.cropIds()!=null&&p.cropIds().contains(slug)).toList();}
 @GetMapping("/pests") public List<Pest> pests(){return rows("pests",Pest.class).stream().sorted(Comparator.comparing(Pest::name)).toList();}
 @GetMapping("/pests/{slug}") public Pest pest(@PathVariable String slug){return pests().stream().filter(p->p.slug().equals(slug)).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Pest not found"));}
 @GetMapping("/pests/{slug}/products") public List<Models.Product> pestProducts(@PathVariable String slug){pest(slug);return catalog.matching(null,null,null,slug);}
 @GetMapping("/crops/{slug}/products") public List<Models.Product> cropProducts(@PathVariable String slug){crop(slug);return catalog.matching(null,null,slug,null);}
 @GetMapping("/admin/crops") public List<Crop> adminCrops(){return crops();}
 @PostMapping("/admin/crops") public Crop createCrop(@RequestBody Crop value){return saveCrop(null,value);}
 @PutMapping("/admin/crops/{id}") public Crop updateCrop(@PathVariable String id,@RequestBody Crop value){return saveCrop(id,value);}
 private Crop saveCrop(String id,Crop value){
  if(value==null||value.name()==null||value.name().isBlank()||value.name().length()>120)
   throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Crop name required");
  String key=slug(id==null?value.slug():id);
  image(value.imageUrl());
  synchronized(store){
   Object previous=store.map("crops").get(key);
   if(id==null && previous!=null)throw new ResponseStatusException(HttpStatus.CONFLICT,"A crop with this slug already exists");
   if(id!=null && previous==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Crop not found");
   List<CropStage> stages=value.stages();
   if(stages==null && previous!=null) stages=store.mapper.convertValue(previous,Crop.class).stages();
   if(stages!=null){
    store.require(stages.size()<=30,"A crop can have up to 30 stages");
    Set<String> stageIds=new HashSet<>();
    List<CropStage> validated=new ArrayList<>();
    for(CropStage stage:stages){
     store.require(stage!=null && stage.id()!=null && stage.id().matches("[a-zA-Z0-9-]{1,80}") && stageIds.add(stage.id()),"Each stage must have a unique ID");
     store.require(stage.name()!=null && !stage.name().isBlank() && stage.name().length()<=120,"A stage name is required");
     store.require(stage.days()>=1 && stage.days()<=3650,"Stage length must be 1 to 3650 days");
     image(stage.imageUrl());
     validated.add(new CropStage(stage.id(),stage.name().trim(),Objects.toString(stage.imageUrl(),"").trim(),stage.days()));
    }
    stages=List.copyOf(validated);
   }
   String description=Objects.toString(value.description(),"").trim();
   store.require(description.length()<=4000,"Crop description is limited to 4000 characters");
   Crop saved=new Crop(key,value.name().trim(),key,value.imageUrl(),description,stages);
   store.map("crops").put(key,saved);store.save();return saved;
  }
 }
 @DeleteMapping("/admin/crops/{id}") public ResponseEntity<Void> deleteCrop(@PathVariable String id){synchronized(store){if(!store.map("crops").containsKey(id))throw new ResponseStatusException(HttpStatus.NOT_FOUND);if(catalog.products(true).stream().anyMatch(product->product.cropTags().contains(id)))throw new ResponseStatusException(HttpStatus.CONFLICT,"Unlink products from this crop before deleting it");store.map("crops").remove(id);for(Pest p:pests())if(p.cropIds()!=null&&p.cropIds().contains(id)){List<String> remaining=new ArrayList<>(p.cropIds());remaining.remove(id);store.map("pests").put(p.id(),new Pest(p.id(),p.name(),p.slug(),p.imageUrl(),p.description(),p.symptoms(),remaining,p.kind()));}store.save();}return ResponseEntity.noContent().build();}
 @GetMapping("/admin/pests") public List<Pest> adminPests(){return pests();}
 @PostMapping("/admin/pests") public Pest createPest(@RequestBody Pest value){return savePest(null,value);}
 @PutMapping("/admin/pests/{id}") public Pest updatePest(@PathVariable String id,@RequestBody Pest value){return savePest(id,value);}
 private Pest savePest(String id,Pest value){
  if(value==null||value.name()==null||value.name().isBlank()||value.name().length()>120)
   throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Pest or disease name required");
  String key=slug(id==null?value.slug():id);
  image(value.imageUrl());
  List<String> cropIds=value.cropIds()==null?List.of():value.cropIds().stream().distinct().toList();
  synchronized(store){
   Object previous=store.map("pests").get(key);
   if(id==null && previous!=null)throw new ResponseStatusException(HttpStatus.CONFLICT,"A pest or disease with this slug already exists");
   if(id!=null && previous==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Pest or disease not found");
   String kind=value.kind();
   if(kind==null && previous!=null)kind=store.mapper.convertValue(previous,Pest.class).kind();
   if(kind==null)kind="pest";
   store.require("pest".equals(kind)||"disease".equals(kind),"Choose Pest or Disease");
   store.require(!cropIds.isEmpty(),"Link at least one crop");
   for(String crop:cropIds)store.require(store.map("crops").containsKey(crop),"Unknown crop "+crop);
   Pest saved=new Pest(key,value.name().trim(),key,value.imageUrl(),Objects.toString(value.description(),""),Objects.toString(value.symptoms(),""),cropIds,kind);
   store.map("pests").put(key,saved);store.save();return saved;
  }
 }
 @DeleteMapping("/admin/pests/{id}") public ResponseEntity<Void> deletePest(@PathVariable String id){synchronized(store){if(store.map("pests").remove(id)==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND);for(Models.Product p:catalog.products(true))if(p.pestIds().contains(id)){List<String> linked=new ArrayList<>(p.pestIds());linked.remove(id);catalog.saveProduct(p.id(),p.withPests(linked));}store.save();}return ResponseEntity.noContent().build();}
}
