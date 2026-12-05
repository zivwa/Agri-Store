package com.zivwa.agristore.catalog;

import com.zivwa.agristore.persistence.LocalStore;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
@ConditionalOnExpression("'${app.auth-mode:local}' == 'local' or '${app.auth-mode:local}' == 'firebase-commerce'")
public class CatalogAdministrationController {
    private final LocalStore s;

    public CatalogAdministrationController(LocalStore store) {
        this.s = store;
    }

 @GetMapping("/admin/products") public List<Models.Product> adminProducts(){return s.catalog.products(true);}
 @PostMapping("/admin/products") public Models.Product createProduct(@RequestBody Models.Product p){return saveProduct(null,p);}
 @PutMapping("/admin/products/{id}") public Models.Product updateProduct(@PathVariable String id,@RequestBody Models.Product p){s.catalog.detail(id,true);return saveProduct(id,p);}
 private Models.Product saveProduct(String id,Models.Product p){synchronized(s){s.require(p.availableStock()>=0,"Stock cannot be negative");Models.Product previous=id==null?null:s.catalog.detail(id,true);for(String crop:p.cropTags())s.require(s.map("crops").containsKey(crop)||previous!=null&&previous.cropTags().contains(crop),"Unknown linked crop "+crop);for(String pest:p.pestIds())s.require(s.map("pests").containsKey(pest)||previous!=null&&previous.pestIds().contains(pest),"Unknown linked pest "+pest);if ("pest".equals(p.mainSection()) &&
  (previous==null || !"pest".equals(previous.mainSection()) ||
   !previous.cropTags().equals(p.cropTags()) || !previous.pestIds().equals(p.pestIds()))) {
   s.require(p.cropTags().size()==1 && p.pestIds().size()==1 &&
    s.pestBelongsToCrop(p.pestIds().get(0),p.cropTags().get(0)),"Choose one pest linked to the selected crop");
  }
  var out=s.catalog.saveProduct(id,p);if(p.variants().isEmpty())out=s.catalog.updateStock(out.id(),p.availableStock());s.save();return out;}}
 @DeleteMapping("/admin/products/{id}") public ResponseEntity<Void> archive(@PathVariable String id){synchronized(s){s.catalog.deactivate(id);s.save();return ResponseEntity.noContent().build();}}
 @DeleteMapping("/admin/products/{id}/permanent") public ResponseEntity<Void> deleteProduct(@PathVariable String id){synchronized(s){s.catalog.deleteProduct(id);for(Object cart:s.map("carts").values())s.obj(cart).keySet().removeIf(key->key.equals(id)||key.startsWith(id+"::"));s.save();return ResponseEntity.noContent().build();}}
 @GetMapping("/admin/categories") public List<Models.Category> adminCategories(){return s.catalog.categories(true);}
 @PostMapping("/admin/categories") public Models.Category category(@RequestBody Models.Category c){return category(null,c);}
 @PutMapping("/admin/categories/{id}") public Models.Category category(@PathVariable String id,@RequestBody Models.Category c){synchronized(s){var result=s.catalog.saveCategory(id,c);s.save();return result;}}
 @DeleteMapping("/admin/categories/{id}") public ResponseEntity<Void> deleteCategory(@PathVariable String id){synchronized(s){s.catalog.deleteCategory(id);s.save();return ResponseEntity.noContent().build();}}
}
