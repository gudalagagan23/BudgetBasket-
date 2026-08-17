package com.budgetbasket.api.model;
import java.math.BigDecimal;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
@Document("products") public class Product { @Id private String id; private String name; private String category; private BigDecimal price; private int stock;
 public String getId(){return id;} public String getName(){return name;} public String getCategory(){return category;} public BigDecimal getPrice(){return price;} public int getStock(){return stock;}
 public void reduceStock(int quantity){if(quantity<1||stock<quantity)throw new IllegalStateException("Product is unavailable");stock-=quantity;}
}
