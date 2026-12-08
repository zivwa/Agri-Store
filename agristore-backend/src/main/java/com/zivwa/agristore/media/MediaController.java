package com.zivwa.agristore.media;

import com.zivwa.agristore.merchandising.MerchandisingController;

import com.zivwa.agristore.persistence.LocalStore;
import com.google.cloud.storage.Blob;
import com.google.cloud.storage.Bucket;
import com.google.cloud.storage.StorageException;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.io.BufferedInputStream;
import java.nio.channels.Channels;
import org.springframework.core.io.InputStreamResource;
import java.nio.file.*;
import java.util.*;

@RestController @RequestMapping("/api/v1")
@ConditionalOnExpression("'${app.auth-mode:local}' == 'local' or '${app.auth-mode:local}' == 'firebase-commerce'")
public class MediaController {
    private final LocalStore store;
    private final MerchandisingController merchandising;
    private final Path media;
    private final ObjectProvider<Bucket> cloudBucket;

    public MediaController(LocalStore store, MerchandisingController merchandising,
                           @Value("${app.media-dir:./data/uploads}") String mediaDir,
                           ObjectProvider<Bucket> cloudBucket) {
        this.store = store;
        this.merchandising = merchandising;
        this.media = Path.of(mediaDir).toAbsolutePath().normalize();
        this.cloudBucket = cloudBucket;
    }

    private Bucket bucket() {
        Bucket bucket = cloudBucket.getIfAvailable();
        if (bucket == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Firebase Storage is not configured");
        }
        return bucket;
    }

 private static final List<String> DEAL_FOLDERS=List.of("Cotton","Groundnut","Chilli","Flower");
 private static final List<String> BANNER_FOLDERS=List.of("Deals of the Day","Seasonal Offers","Crop Kits","Top Brands");
 public record DealSlide(String imageUrl,String posterUrl){}
 @GetMapping("/deal-slides")
 public Map<String,Object> dealSlides(){
  synchronized(store){
   return new LinkedHashMap<>(slideSettings("dealSlides"));
  }
 }
 private Map<String,Object> slideSettings(String key){
  Object saved=store.map("settings").get(key);
  return saved==null?new LinkedHashMap<>():store.mapper.convertValue(saved,new com.fasterxml.jackson.core.type.TypeReference<Map<String,Object>>(){});
 }
 @PostMapping(value="/admin/deal-slides/{slot}",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
 public DealSlide replaceDealSlide(@PathVariable int slot,@RequestPart("file") MultipartFile file) throws IOException {
  store.require(slot>=1&&slot<=4,"Choose a slide from 1 to 4");
  store.require(!file.isEmpty()&&file.getSize()<=5*1024*1024,"Choose a GIF up to 5 MB");
  byte[] gif=file.getBytes();
  String header=gif.length<6?"":new String(gif,0,6,java.nio.charset.StandardCharsets.US_ASCII);
  store.require(header.equals("GIF87a")||header.equals("GIF89a"),"Choose a valid GIF file");
  try(var input=new java.io.ByteArrayInputStream(gif);
      var stream=javax.imageio.ImageIO.createImageInputStream(input);
      var poster=new java.io.ByteArrayOutputStream()){
   var reader=javax.imageio.ImageIO.getImageReadersByFormatName("gif").next();
   try{
    reader.setInput(stream);
    int width=reader.getWidth(0),height=reader.getHeight(0);
    store.require(width>0&&height>0&&width<=4096&&height<=4096&&(long)width*height<=8_000_000,"GIF dimensions are too large");
    javax.imageio.ImageIO.write(reader.read(0),"png",poster);
   }catch(javax.imageio.IIOException e){
    throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"This GIF could not be decoded",e);
   }finally{reader.dispose();}
   String path="Deals of the Day/"+DEAL_FOLDERS.get(slot-1)+"/"+UUID.randomUUID();
   writeCarouselMedia(path+".gif",gif,"image/gif");
   writeCarouselMedia(path+".png",poster.toByteArray(),"image/png");
   DealSlide slide=new DealSlide(carouselMediaUrl(path+".gif"),carouselMediaUrl(path+".png"));
   synchronized(store){
    var slides=slideSettings("dealSlides");
    slides.put(String.valueOf(slot),slide);
    store.map("settings").put("dealSlides",slides);
    store.save();
   }
   return slide;
  }
 }
 @GetMapping("/home-banners")
 public Map<String,Object> homeBanners(){
  synchronized(store){return slideSettings("homeBanners");}
 }
 @PostMapping(value="/admin/home-banners/{slot}",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
 public DealSlide replaceHomeBanner(@PathVariable int slot,@RequestPart("file") MultipartFile file) throws IOException {
  store.require(slot>=1&&slot<=4,"Choose a banner from 1 to 4");
  store.require(!file.isEmpty()&&file.getSize()<=5*1024*1024,"Choose an image up to 5 MB");
  byte[] bytes=file.getBytes();
  String extension=imageExtension(bytes);
  String path="Homepage Banners/"+BANNER_FOLDERS.get(slot-1)+"/"+UUID.randomUUID()+"."+extension;
  writeCarouselMedia(path,bytes,imageContentType(extension));
  String url=carouselMediaUrl(path);
  DealSlide banner=new DealSlide(url,url);
  synchronized(store){
   var banners=slideSettings("homeBanners");
   banners.put(String.valueOf(slot),banner);
   store.map("settings").put("homeBanners",banners);
   store.save();
  }
  return banner;
 }
 private String imageExtension(byte[] bytes){
  if(bytes.length>7&&(bytes[0]&255)==137&&(bytes[1]&255)==80&&(bytes[2]&255)==78&&(bytes[3]&255)==71)return "png";
  if(bytes.length>3&&(bytes[0]&255)==255&&(bytes[1]&255)==216&&(bytes[2]&255)==255)return "jpg";
  if(bytes.length>11&&new String(bytes,0,4,java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF")&&new String(bytes,8,4,java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP"))return "webp";
  throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Only PNG, JPEG and WebP images are accepted");
 }
 private String imageContentType(String extension){
  return "image/"+(extension.equals("jpg")?"jpeg":extension);
 }
 private void writeCarouselMedia(String path,byte[] bytes,String mime) throws IOException {
  if(store.firebaseMode){
   try{bucket().create(path,bytes,mime);}
   catch(StorageException e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firebase Storage upload failed",e);}
  }else{
   Path destination=media.resolve(path);
   Files.createDirectories(destination.getParent());
   Files.write(destination,bytes,StandardOpenOption.CREATE_NEW);
  }
 }
 private String carouselMediaUrl(String path){
  return "/api/v1/media/asset?path="+java.net.URLEncoder.encode(path,java.nio.charset.StandardCharsets.UTF_8);
 }
 private static final Set<String> BRAND_PLACEMENTS=Set.of("top","seeds","pesticides");
 public record Brand(String name,String imageUrl,List<String> placements){
  public Brand {
   placements=placements==null?List.of("top"):List.copyOf(placements);
  }
 }

 @GetMapping("/brands")
 public List<Brand> brands(){
  synchronized(store){
   return brandSettings().values().stream()
    .map(value->store.mapper.convertValue(value,Brand.class))
    .sorted(Comparator.comparing(Brand::name,String.CASE_INSENSITIVE_ORDER)).toList();
  }
 }

 @PostMapping(value="/admin/brands",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
 public Brand saveBrand(@RequestParam String name,
                        @RequestParam(required=false) List<String> placements,
                        @RequestPart(required=false) MultipartFile file) throws IOException {
  store.require(placements==null||(!placements.isEmpty()&&BRAND_PLACEMENTS.containsAll(placements)),
   "Choose a valid homepage brand section");
  String label=name.strip();
  store.require(!label.isBlank()&&label.length()<=120&&label.chars().noneMatch(Character::isISOControl),
   "Enter a valid brand name up to 120 characters");
  String key=UUID.nameUUIDFromBytes(label.toLowerCase(Locale.ROOT).getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
  String imageUrl=null;
  if(file!=null&&!file.isEmpty()){
   store.require(file.getSize()<=5*1024*1024,"Choose an image up to 5 MB");
   byte[] bytes=file.getBytes();
   String extension=imageExtension(bytes);
   String path="Brands/"+key+"/"+UUID.randomUUID()+"."+extension;
   writeCarouselMedia(path,bytes,imageContentType(extension));
   imageUrl=carouselMediaUrl(path);
  }
  synchronized(store){
   Map<String,Object> brands=brandSettings();
   Brand previous=store.mapper.convertValue(brands.get(key),Brand.class);
   Brand brand=new Brand(previous==null?label:previous.name(),
    imageUrl!=null?imageUrl:previous==null?"":previous.imageUrl(),
    placements!=null?placements.stream().distinct().toList():previous==null?List.of("top"):previous.placements());
   brands.put(key,brand);
   store.map("settings").put("brands",brands);
   store.save();
   return brand;
  }
 }

 private Map<String,Object> brandSettings(){
  return new LinkedHashMap<>(store.obj(store.map("settings").get("brands")));
 }
 @PostMapping(value="/admin/media",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) public Map<String,String> upload(@RequestPart("file") MultipartFile file,
  @RequestParam(defaultValue="") String section, @RequestParam(defaultValue="") String type,
  @RequestParam(defaultValue="") String crop, @RequestParam(defaultValue="") String pest,
  @RequestParam(defaultValue="") String product, @RequestParam(defaultValue="") String stage) throws IOException {
  String directory = section.isBlank() ? "" : productMediaDirectory(section, type, crop, pest, product, stage);
  boolean productImage = PRODUCT_FOLDERS.containsKey(section);
  if(file.isEmpty())throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose a nonempty image");
  if(!productImage && file.getSize()>5*1024*1024)throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose an image up to 5 MB");
  try(var input=new BufferedInputStream(file.getInputStream())) {
  input.mark(12);
  String extension=imageExtension(input.readNBytes(12));
  input.reset();
  String mime=imageContentType(extension);
  String filename=UUID.randomUUID()+"."+extension;
  String objectName = directory.isEmpty() ? "media/" + filename : directory + "/" + filename;
  if(store.firebaseMode){
   try{
    if(productImage) bucket().create(objectName,input,mime);
    else bucket().create(objectName,input.readAllBytes(),mime);
   }
   catch(StorageException e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firebase Storage upload failed",e);}
  }else{
   Path destination = media.resolve(directory.isEmpty() ? filename : objectName).normalize();
   if (!destination.startsWith(media)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid upload location");
   Files.createDirectories(destination.getParent());
   try(var output=Files.newOutputStream(destination,StandardOpenOption.CREATE_NEW)){
    try { input.transferTo(output); } catch(IOException e) { output.close(); Files.deleteIfExists(destination); throw e; }
   }
  }
  String url = directory.isEmpty() ? "/api/v1/media/" + filename :
   "/api/v1/media/asset?path=" + java.net.URLEncoder.encode(objectName,java.nio.charset.StandardCharsets.UTF_8);
  return Map.of("url",url,"contentType",mime);
  }
 }
 private static final Map<String,String> PRODUCT_FOLDERS = Map.of(
  "pest","pest-control","kits","crop-kits","categories","categories","store","store",
  "npk-store","npk-store","store-seeds","store-seeds","organic","organic","nutrients","nutrients");
 private static final Map<String,String> CATEGORY_FOLDERS=Map.of(
  "seeds","Seeds","insecticides","Insecticides","fungicides","Fungicides","herbicides","Herbicides",
  "growth-promoters","Growth Promoters","nutrients","Nutrients","npk","N.P.K");
 private static final Map<String,String> ORGANIC_TOPIC_FOLDERS=Map.of(
  "organic-manure","Organic Manure",
  "nano-fertilizer","Nano Fertiliser",
  "bio-fertilizer","Bio-Fertiliser",
  "natural-decoction","Natural Decoction");
 private String folderSegment(String value){
  String name=value==null?"":value.trim();
  store.require(name.matches("[\\p{L}\\p{N}][\\p{L}\\p{N} ._-]{0,79}")&&!name.endsWith("."),"Use a folder name with up to 80 letters, numbers, spaces, dots, hyphens or underscores");
  return name;
 }
 private String cropFolder(String crop){
  var row=merchandising.crops().stream().filter(c->c.slug().equals(crop)).findFirst()
   .orElseThrow(()->new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose a valid crop"));
  return crop.equals("rice")?"Rice":folderSegment(row.name());
 }
 private String productMediaDirectory(String section,String type,String crop,String pest,String product,String stage) {
  synchronized(store){
   return switch(section){
    case "categories" -> "Categories/"+folderSegment(CATEGORY_FOLDERS.get(type))+"/"+folderSegment(product);
    case "kits" -> {
     var selected=merchandising.crop(crop);
     String directory = selected.stages() == null
      ? folderSegment(stageFolder(stage))
      : selected.stages().stream().filter(item->item.id().equals(stage))
       .findFirst().map(item->folderSegment(stageFolder(item.name())))
       .orElseThrow(()->new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose a growth stage for this crop"));
     yield "Complete Crop Kit/"+cropFolder(crop)+"/"+directory+"/"+folderSegment(product);
    }
    case "pest" -> {
     store.require(store.pestBelongsToCrop(pest,crop),"Choose a pest linked to the crop");
     yield "Pest control/"+cropFolder(crop)+"/"+folderSegment(merchandising.pest(pest).name())+"/"+folderSegment(product);
    }
    case "nutrients" -> "Crop Nutrition/"+folderSegment(product);
    case "organic" -> {
     String topic=ORGANIC_TOPIC_FOLDERS.get(type);
     store.require(topic!=null,"Choose an organic product type");
     yield "Organic and Natural Farming Kit/"+topic+"/"+folderSegment(product);
    }
    case "store","npk-store","store-seeds" -> "Store/"+folderSegment(product);
    case "crop-image" -> "Complete Crop Kit/"+folderSegment(crop)+"/_crop-images";
    case "stage-image" -> "Complete Crop Kit/"+folderSegment(crop)+"/"+folderSegment(stageFolder(stage))+"/_stage-images";
    case "pest-image" -> "Pest control/"+cropFolder(crop)+"/"+folderSegment(pest)+"/_guide-images";
    default -> throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_ENTITY,"Choose a valid upload section");
   };
  }
 }
 private String stageFolder(String name){
  return name.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+","-").replaceAll("^-|-$","");
 }
 @GetMapping("/media/{filename}") public ResponseEntity<byte[]> media(@PathVariable String filename) throws IOException {
  if(!filename.matches("[a-f0-9-]{36}\\.(png|jpg|webp)"))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  Path path=media.resolve(filename);byte[] bytes;
  if(Files.isRegularFile(path))bytes=Files.readAllBytes(path);
  else if(store.firebaseMode){
   try{Blob blob=bucket().get("media/"+filename);if(blob==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND);bytes=blob.getContent();}
   catch(StorageException e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firebase Storage read failed",e);}
  }else throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  MediaType type=filename.endsWith(".png")?MediaType.IMAGE_PNG:filename.endsWith(".jpg")?MediaType.IMAGE_JPEG:MediaType.parseMediaType("image/webp");
  return ResponseEntity.ok().contentType(type).cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(30))).body(bytes);
 }
 /** Backward compatibility for existing catalog image links saved as /media/asset?path=Categories/... */
 @GetMapping(value="/media/asset",params="path") public ResponseEntity<InputStreamResource> legacyMediaAsset(@RequestParam String path) throws IOException {
  String objectName=path==null?"":path.trim().replace('\\','/');
  if(objectName.isBlank()||objectName.length()>1024||objectName.startsWith("/")||objectName.indexOf('\0')>=0)throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  String[] segments=objectName.split("/",-1);
  for(String segment:segments)if(segment.isBlank()||segment.equals(".")||segment.equals(".."))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  boolean knownImageFolder=List.of("Categories/","Pest control/","Complete Crop Kit/","Store/","Organic and Natural Farming Kit/","Nutrient Management/","Crop Nutrition/").stream().anyMatch(objectName::startsWith)
   || objectName.matches("Brands/[a-f0-9-]{36}/[a-f0-9-]{36}[.](png|jpg|webp)");
  boolean productImage = objectName.matches("product-images/(?:[a-z0-9-]{1,80}/){2,4}[a-f0-9-]{36}[.](png|jpg|webp)")
   && PRODUCT_FOLDERS.containsValue(segments[1]);
  boolean dealImage=objectName.matches("Deals of the Day/slide-[1-4]/[a-f0-9-]{36}[.](gif|png)");
  boolean bannerImage=objectName.matches("Homepage Banners/banner-[1-4]/[a-f0-9-]{36}[.](png|jpg|webp)");
  if(segments.length==3){
   dealImage |= segments[0].equals("Deals of the Day") && DEAL_FOLDERS.contains(segments[1])
    && segments[2].matches("[a-f0-9-]{36}[.](gif|png)");
   bannerImage |= segments[0].equals("Homepage Banners") && BANNER_FOLDERS.contains(segments[1])
    && segments[2].matches("[a-f0-9-]{36}[.](png|jpg|webp)");
  }
  if((!knownImageFolder && !productImage && !dealImage && !bannerImage)||objectName.chars().anyMatch(Character::isISOControl)||!objectName.matches("(?i).+\\.(png|jpe?g|webp|gif|avif)"))throw new ResponseStatusException(HttpStatus.NOT_FOUND);

  InputStreamResource body;long length;String storedType=null;
  if(store.firebaseMode){
   try{Blob blob=bucket().get(objectName);if(blob==null)throw new ResponseStatusException(HttpStatus.NOT_FOUND);body=new InputStreamResource(() -> Channels.newInputStream(blob.reader()));length=blob.getSize();storedType=blob.getContentType();}
   catch(StorageException e){throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Firebase Storage image read failed",e);}
  }else{
   Path file=media.resolve(objectName).normalize();
   if(!file.startsWith(media)||!Files.isRegularFile(file))throw new ResponseStatusException(HttpStatus.NOT_FOUND);
   length=Files.size(file);body=new InputStreamResource(() -> Files.newInputStream(file));
  }
  MediaType type;
  try{type=storedType==null||storedType.isBlank()?MediaTypeFactory.getMediaType(objectName).orElse(MediaType.APPLICATION_OCTET_STREAM):MediaType.parseMediaType(storedType);}
  catch(IllegalArgumentException e){type=MediaTypeFactory.getMediaType(objectName).orElse(MediaType.APPLICATION_OCTET_STREAM);}
  return ResponseEntity.ok().contentType(type).contentLength(length).cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(30))).body(body);
 }
}
