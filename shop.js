const PRODUCTS = {
  apple: { name: "Apple", emoji: "🍏", stock: 25, maxStock: 30 },
  banana: { name: "Banana", emoji: "🍌", stock: 18, maxStock: 25 },
  lemon: { name: "Lemon", emoji: "🍋", stock: 12, maxStock: 20 },
};

// Inventory management system
const INVENTORY = {
  // Initialize inventory from localStorage or use default values
  init() {
    const savedInventory = localStorage.getItem('fruitInventory');
    if (savedInventory) {
      const saved = JSON.parse(savedInventory);
      Object.keys(PRODUCTS).forEach(key => {
        if (saved[key]) {
          PRODUCTS[key].stock = saved[key].stock;
        }
      });
    }
    this.startRealTimeUpdates();
  },

  // Save inventory to localStorage
  save() {
    const inventoryData = {};
    Object.keys(PRODUCTS).forEach(key => {
      inventoryData[key] = { stock: PRODUCTS[key].stock };
    });
    localStorage.setItem('fruitInventory', JSON.stringify(inventoryData));
  },

  // Get stock level for a product
  getStock(productId) {
    return PRODUCTS[productId] ? PRODUCTS[productId].stock : 0;
  },

  // Check if product is in stock
  isInStock(productId) {
    return this.getStock(productId) > 0;
  },

  // Get stock status (in-stock, low-stock, out-of-stock)
  getStockStatus(productId) {
    const product = PRODUCTS[productId];
    if (!product) return 'unknown';
    
    const stock = product.stock;
    const maxStock = product.maxStock;
    
    if (stock === 0) return 'out-of-stock';
    if (stock <= maxStock * 0.3) return 'low-stock';
    return 'in-stock';
  },

  // Reduce stock when item is added to basket
  reduceStock(productId, quantity = 1) {
    const product = PRODUCTS[productId];
    if (product && product.stock >= quantity) {
      product.stock -= quantity;
      this.save();
      this.updateUI();
      return true;
    }
    return false;
  },

  // Simulate real-time inventory changes (deliveries, other customers purchasing)
  startRealTimeUpdates() {
    // Simulate inventory changes every 15-30 seconds
    setInterval(() => {
      this.simulateInventoryChange();
    }, Math.random() * 15000 + 15000); // 15-30 seconds
  },

  // Simulate random inventory changes
  simulateInventoryChange() {
    const products = Object.keys(PRODUCTS);
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const product = PRODUCTS[randomProduct];
    
    // 70% chance of restocking, 30% chance of stock reduction (other customers)
    if (Math.random() < 0.7) {
      // Restock
      const restockAmount = Math.floor(Math.random() * 5) + 1;
      const newStock = Math.min(product.stock + restockAmount, product.maxStock);
      if (newStock > product.stock) {
        product.stock = newStock;
        this.showInventoryNotification(`🚚 Fresh ${product.name}s just arrived! Stock: ${product.stock}`);
      }
    } else {
      // Other customer purchase
      const purchaseAmount = Math.floor(Math.random() * 3) + 1;
      if (product.stock >= purchaseAmount) {
        product.stock -= purchaseAmount;
        if (product.stock <= product.maxStock * 0.3 && product.stock > 0) {
          this.showInventoryNotification(`⚠️ ${product.name} is running low! Only ${product.stock} left`);
        } else if (product.stock === 0) {
          this.showInventoryNotification(`❌ ${product.name} is now out of stock`);
        }
      }
    }
    
    this.save();
    this.updateUI();
  },

  // Show inventory notification
  showInventoryNotification(message) {
    // Create or update notification element
    let notification = document.getElementById('inventory-notification');
    if (!notification) {
      notification = document.createElement('div');
      notification.id = 'inventory-notification';
      notification.className = 'inventory-notification';
      document.body.appendChild(notification);
    }
    
    notification.textContent = message;
    notification.classList.add('show');
    
    // Auto-hide after 4 seconds
    setTimeout(() => {
      notification.classList.remove('show');
    }, 4000);
  },

  // Update all UI elements with current inventory status
  updateUI() {
    // Update product listings on main page
    this.updateProductListings();
    
    // Update individual product pages
    this.updateProductPage();
    
    // Update bundles availability
    this.updateBundlesAvailability();
  },

  // Update product listings on main page
  updateProductListings() {
    const emojiList = document.querySelector('.emoji-list');
    if (emojiList) {
      const productItems = emojiList.querySelectorAll('li');
      productItems.forEach((item, index) => {
        const productKeys = Object.keys(PRODUCTS);
        const productId = productKeys[index];
        
        if (productId) {
          const status = this.getStockStatus(productId);
          const stock = this.getStock(productId);
          
          // Remove existing status indicators
          const existingIndicator = item.querySelector('.stock-indicator');
          if (existingIndicator) {
            existingIndicator.remove();
          }
          
          // Add stock indicator
          const indicator = document.createElement('div');
          indicator.className = `stock-indicator ${status}`;
          
          let indicatorText = '';
          let indicatorColor = '';
          
          switch (status) {
            case 'in-stock':
              indicatorText = `✅ In Stock (${stock})`;
              indicatorColor = '#4CAF50';
              break;
            case 'low-stock':
              indicatorText = `⚠️ Low Stock (${stock})`;
              indicatorColor = '#FF9800';
              break;
            case 'out-of-stock':
              indicatorText = '❌ Out of Stock';
              indicatorColor = '#F44336';
              break;
          }
          
          indicator.innerHTML = indicatorText;
          indicator.style.color = indicatorColor;
          indicator.style.fontSize = '0.9rem';
          indicator.style.fontWeight = '600';
          indicator.style.marginTop = '0.5rem';
          
          item.appendChild(indicator);
          
          // Disable/enable product links based on availability
          const links = item.querySelectorAll('a');
          links.forEach(link => {
            if (status === 'out-of-stock') {
              link.style.opacity = '0.5';
              link.style.pointerEvents = 'none';
            } else {
              link.style.opacity = '1';
              link.style.pointerEvents = 'auto';
            }
          });
        }
      });
    }
  },

  // Update individual product pages
  updateProductPage() {
    const addToBasketBtn = document.getElementById('addToBasket');
    if (addToBasketBtn) {
      // Get product ID from current page
      const currentPath = window.location.pathname;
      let productId = null;
      
      if (currentPath.includes('apple')) productId = 'apple';
      else if (currentPath.includes('banana')) productId = 'banana';
      else if (currentPath.includes('lemon')) productId = 'lemon';
      
      if (productId) {
        const status = this.getStockStatus(productId);
        const stock = this.getStock(productId);
        
        // Update or create stock display
        let stockDisplay = document.getElementById('stock-display');
        if (!stockDisplay) {
          stockDisplay = document.createElement('div');
          stockDisplay.id = 'stock-display';
          stockDisplay.style.marginBottom = '1rem';
          addToBasketBtn.parentNode.insertBefore(stockDisplay, addToBasketBtn);
        }
        
        // Update button and display based on stock status
        switch (status) {
          case 'in-stock':
            addToBasketBtn.disabled = false;
            addToBasketBtn.textContent = 'Add to Basket';
            addToBasketBtn.style.opacity = '1';
            stockDisplay.innerHTML = `<span style="color: #4CAF50; font-weight: 600;">✅ In Stock (${stock} available)</span>`;
            break;
          case 'low-stock':
            addToBasketBtn.disabled = false;
            addToBasketBtn.textContent = 'Add to Basket';
            addToBasketBtn.style.opacity = '1';
            stockDisplay.innerHTML = `<span style="color: #FF9800; font-weight: 600;">⚠️ Low Stock (Only ${stock} left!)</span>`;
            break;
          case 'out-of-stock':
            addToBasketBtn.disabled = true;
            addToBasketBtn.textContent = 'Out of Stock';
            addToBasketBtn.style.opacity = '0.5';
            stockDisplay.innerHTML = `<span style="color: #F44336; font-weight: 600;">❌ Out of Stock</span>`;
            break;
        }
      }
    }
  },

  // Update bundles availability
  updateBundlesAvailability() {
    const bundleCards = document.querySelectorAll('.bundle-card');
    bundleCards.forEach(card => {
      const bundleButton = card.querySelector('button');
      if (bundleButton) {
        const bundleId = bundleButton.getAttribute('onclick')?.match(/addBundle\('(.+?)'\)/)?.[1];
        if (bundleId && BUNDLES[bundleId]) {
          const bundle = BUNDLES[bundleId];
          const isAvailable = bundle.products.every(productId => this.isInStock(productId));
          
          // Update or create availability indicator
          let availabilityIndicator = card.querySelector('.bundle-availability');
          if (!availabilityIndicator) {
            availabilityIndicator = document.createElement('div');
            availabilityIndicator.className = 'bundle-availability';
            availabilityIndicator.style.marginBottom = '1rem';
            bundleButton.parentNode.insertBefore(availabilityIndicator, bundleButton);
          }
          
          if (isAvailable) {
            bundleButton.disabled = false;
            bundleButton.style.opacity = '1';
            availabilityIndicator.innerHTML = '<span style="color: #4CAF50; font-weight: 600;">✅ All items available</span>';
          } else {
            bundleButton.disabled = true;
            bundleButton.style.opacity = '0.5';
            availabilityIndicator.innerHTML = '<span style="color: #F44336; font-weight: 600;">❌ Some items out of stock</span>';
          }
        }
      }
    });
  }
};

const BUNDLES = {
  healthy_mix: {
    name: "Healthy Mix",
    products: ["apple", "banana"],
    emoji: "🍏🍌"
  },
  citrus_lovers: {
    name: "Citrus Lovers",
    products: ["lemon", "apple"],
    emoji: "🍋🍏"
  },
  tropical_party: {
    name: "Tropical Party",
    products: ["banana", "lemon"],
    emoji: "🍌🍋"
  },
  fruit_feast: {
    name: "Fruit Feast",
    products: ["apple", "banana", "lemon"],
    emoji: "🍏🍌🍋"
  }
};

function getBasket() {
  const basket = localStorage.getItem("basket");
  return basket ? JSON.parse(basket) : {};
}

function addToBasket(product, quantity = 1) {
  // Check if product is in stock before adding to basket
  if (!INVENTORY.isInStock(product)) {
    INVENTORY.showInventoryNotification(`❌ ${PRODUCTS[product]?.name || product} is out of stock!`);
    return false;
  }

  // Check if we have enough stock for the requested quantity
  const currentStock = INVENTORY.getStock(product);
  const basket = getBasket();
  const currentQuantity = basket[product] || 0;
  const totalNeeded = currentQuantity + quantity;
  
  if (totalNeeded > currentStock) {
    INVENTORY.showInventoryNotification(`❌ Not enough ${PRODUCTS[product]?.name || product} in stock! Only ${currentStock} available.`);
    return false;
  }

  // Add to basket (no stock reduction yet - will be done at checkout)
  basket[product] = (basket[product] || 0) + quantity;
  localStorage.setItem("basket", JSON.stringify(basket));
  INVENTORY.showInventoryNotification(`✅ ${quantity} ${PRODUCTS[product]?.name || product}${quantity > 1 ? 's' : ''} added to basket!`);
  return true;
}

function clearBasket() {
  localStorage.removeItem("basket");
}

function updateBasketQuantity(product, newQuantity) {
  const basket = getBasket();
  
  if (newQuantity <= 0) {
    // Remove item from basket
    delete basket[product];
  } else {
    // Check stock availability
    const currentStock = INVENTORY.getStock(product);
    if (newQuantity > currentStock) {
      INVENTORY.showInventoryNotification(`❌ Not enough ${PRODUCTS[product]?.name || product} in stock! Only ${currentStock} available.`);
      return false;
    }
    basket[product] = newQuantity;
  }
  
  localStorage.setItem("basket", JSON.stringify(basket));
  return true;
}

function removeFromBasket(product) {
  return updateBasketQuantity(product, 0);
}

function addBundle(bundleId) {
  const bundle = BUNDLES[bundleId];
  if (bundle) {
    // Check if all products in bundle are in stock
    const basket = getBasket();
    let canAddBundle = true;
    const unavailableProducts = [];

    // Check each product in the bundle
    bundle.products.forEach(productId => {
      const currentQuantity = basket[productId] || 0;
      const currentStock = INVENTORY.getStock(productId);
      
      if (currentQuantity + 1 > currentStock) {
        canAddBundle = false;
        unavailableProducts.push(PRODUCTS[productId]?.name || productId);
      }
    });

    if (!canAddBundle) {
      const productNames = unavailableProducts.join(', ');
      INVENTORY.showInventoryNotification(`❌ Bundle unavailable: ${productNames} out of stock`);
      return false;
    }

    // Add each product from bundle to basket
    bundle.products.forEach(productId => {
      basket[productId] = (basket[productId] || 0) + 1;
    });

    // Add bundle reference for tracking
    const bundleKey = `bundle_${bundleId}`;
    basket[bundleKey] = (basket[bundleKey] || 0) + 1;

    localStorage.setItem("basket", JSON.stringify(basket));
    renderBasketIndicator();
    INVENTORY.showInventoryNotification(`✅ ${bundle.name} bundle added to basket!`);
    return true;
  }
  return false;
}

function renderBasket() {
  const basket = getBasket();
  const basketList = document.getElementById("basketList");
  const cartButtonsRow = document.querySelector(".cart-buttons-row");
  if (!basketList) return;
  basketList.innerHTML = "";
  
  const itemCount = Object.keys(basket).filter(key => !key.startsWith("bundle_")).length;
  
  if (itemCount === 0) {
    basketList.innerHTML = "<li>No products in basket.</li>";
    if (cartButtonsRow) cartButtonsRow.style.display = "none";
    return;
  }

  // Render individual products with quantities
  Object.keys(basket).forEach(item => {
    if (item.startsWith("bundle_")) {
      // Handle bundles separately if needed
      const bundleId = item.replace("bundle_", "");
      const bundle = BUNDLES[bundleId];
      if (bundle && basket[item] > 0) {
        const li = document.createElement("li");
        li.className = "basket-item bundle-item";
        li.innerHTML = `
          <div class="basket-item-content">
            <span class='basket-emoji'>${bundle.emoji}</span> 
            <span class="basket-item-name">${bundle.name} Bundle</span>
            <span class="basket-quantity">x${basket[item]}</span>
          </div>
        `;
        basketList.appendChild(li);
      }
    } else {
      const product = PRODUCTS[item];
      if (product && basket[item] > 0) {
        const li = document.createElement("li");
        li.className = "basket-item product-item";
        li.setAttribute("data-product", item);
        
        li.innerHTML = `
          <div class="basket-item-content">
            <span class='basket-emoji'>${product.emoji}</span> 
            <span class="basket-item-name">${product.name}</span>
          </div>
          <div class="quantity-controls">
            <button class="quantity-btn minus-btn" onclick="adjustQuantity('${item}', -1)" aria-label="Decrease quantity">−</button>
            <span class="quantity-display">${basket[item]}</span>
            <button class="quantity-btn plus-btn" onclick="adjustQuantity('${item}', 1)" aria-label="Increase quantity">+</button>
            <button class="remove-btn" onclick="removeFromBasket('${item}')" aria-label="Remove item">🗑️</button>
          </div>
        `;
        basketList.appendChild(li);
      }
    }
  });
  
  if (cartButtonsRow) cartButtonsRow.style.display = "flex";
}

function adjustQuantity(product, change) {
  const basket = getBasket();
  const currentQuantity = basket[product] || 0;
  const newQuantity = Math.max(0, currentQuantity + change);
  
  if (updateBasketQuantity(product, newQuantity)) {
    renderBasket();
    renderBasketIndicator();
    
    // Update visual basket if on basket page
    if (typeof renderVisualBasket === 'function') {
      renderVisualBasket();
    }
    
    // Animate visual basket changes
    if (typeof animateVisualBasketChange === 'function') {
      if (change > 0) {
        animateVisualBasketChange(product, 'add');
      } else if (newQuantity === 0) {
        animateVisualBasketChange(product, 'remove');
      }
    }
    
    if (newQuantity === 0) {
      INVENTORY.showInventoryNotification(`🗑️ ${PRODUCTS[product]?.name || product} removed from basket`);
    } else if (change > 0) {
      INVENTORY.showInventoryNotification(`➕ Added ${PRODUCTS[product]?.name || product} (Total: ${newQuantity})`);
    } else {
      INVENTORY.showInventoryNotification(`➖ Removed ${PRODUCTS[product]?.name || product} (Total: ${newQuantity})`);
    }
  }
}

function renderBasketIndicator() {
  const basket = getBasket();
  let indicator = document.querySelector(".basket-indicator");
  if (!indicator) {
    const basketLink = document.querySelector(".basket-link");
    if (!basketLink) return;
    indicator = document.createElement("span");
    indicator.className = "basket-indicator";
    basketLink.appendChild(indicator);
  }
  
  // Count total items (sum of all quantities)
  const totalItems = Object.keys(basket).reduce((total, item) => {
    return total + (basket[item] || 0);
  }, 0);
  
  if (totalItems > 0) {
    indicator.textContent = totalItems;
    indicator.style.display = "flex";
  } else {
    indicator.style.display = "none";
  }
}

// Initialize inventory system and update UI on page load
if (document.readyState !== "loading") {
  renderBasketIndicator();
  INVENTORY.init();
} else {
  document.addEventListener("DOMContentLoaded", function() {
    renderBasketIndicator();
    INVENTORY.init();
  });
}

// Patch basket functions to update indicator
const origAddToBasket = window.addToBasket;
window.addToBasket = function (product) {
  const result = origAddToBasket(product);
  renderBasketIndicator();
  return result;
};
const origClearBasket = window.clearBasket;
window.clearBasket = function () {
  origClearBasket();
  renderBasketIndicator();
};
