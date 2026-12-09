package com.zivwa.agristore.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

@Configuration
@ConditionalOnProperty(name = "serve.storefront", havingValue = "true")
public class StorefrontConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(false)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String path, Resource location) throws IOException {
                        if (path.equals("api") || path.startsWith("api/")) return null;
                        Resource resource = super.getResource(path, location);
                        String lastSegment = path.substring(path.lastIndexOf('/') + 1);
                        if (resource != null || lastSegment.contains(".")) return resource;
                        return super.getResource("index.html", location);
                    }
                });
    }
}
