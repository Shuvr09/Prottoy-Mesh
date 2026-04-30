"use client";
import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Search,
  Filter,
  ShoppingCart,
  Plus,
  Minus,
  Pill,
  Star,
  Heart,
  Info,
  AlertTriangle,
  CheckCircle,
  Loader,
  Calendar,
  Package,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// Helper function to get JWT from cookies
const getJWTFromCookies = () => {
  if (typeof document === "undefined") return null;

  let token = null;
  const cookies = document.cookie.split(";");
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split("=");
    if (["jwt", "token", "authToken"].includes(name)) {
      token = value;
      break;
    }
  }

  if (!token && typeof localStorage !== "undefined") {
    token = localStorage.getItem("token");
  }

  return token;
};

// Helper function to create auth headers
const createAuthHeaders = () => {
  const token = getJWTFromCookies();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return "No expiry";
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

// Helper function to check if medicine is expired
const isExpired = (expiryDate) => {
  if (!expiryDate) return false;
  return new Date(expiryDate) < new Date();
};

// Helper function to get days until expiry
const getDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) return null;
  const today = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const MedicineItem = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);

  const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BASE_URL}/api/patient/mediciens`, {
        method: "GET",
        headers: createAuthHeaders(),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Add additional fields to medicines
        const medicinesWithExtras = data.medicines.map((medicine) => ({
          ...medicine,
          // Add default price if unitPrice is not available
          price: medicine.unitPrice || null,
          // Add stock status
          inStock: medicine.quantity > 0 && !isExpired(medicine.expiryDate),
          // Add expiry warning
          expiryWarning: getDaysUntilExpiry(medicine.expiryDate),
        }));

        setMedicines(medicinesWithExtras);
      } else {
        setError("Failed to fetch medicines");
      }
    } catch (error) {
      console.error("Error fetching medicines:", error);
      setError(error.message || "Failed to fetch medicines");
    } finally {
      setLoading(false);
    }
  };

  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch = medicine.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const addToCart = (medicine) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item._id === medicine._id);
      if (existingItem) {
        return prevCart.map((item) =>
          item._id === medicine._id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...medicine, cartQuantity: 1 }];
    });
  };

  const removeFromCart = (medicineId) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) =>
          item._id === medicineId
            ? { ...item, cartQuantity: item.cartQuantity - 1 }
            : item
        )
        .filter((item) => item.cartQuantity > 0);
    });
  };

  const getCartItemQuantity = (medicineId) => {
    const item = cart.find((item) => item._id === medicineId);
    return item ? item.cartQuantity : 0;
  };

  const getTotalPrice = () => {
    return cart
      .reduce((total, item) => {
        if (item.price) {
          return total + item.price * item.cartQuantity;
        }
        return total;
      }, 0)
      .toFixed(2);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.cartQuantity, 0);
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    try {
      setIsOrdering(true);

      // Calculate total amount - set to 0 if any items don't have prices
      let totalAmount = 0;
      let hasUnpricedItems = false;

      for (const item of cart) {
        if (!item.price) {
          hasUnpricedItems = true;
          break;
        }
        totalAmount += item.price * item.cartQuantity;
      }

      // Create order payload according to your backend format
      const orderData = {
        items: cart.map((item) => ({
          medicineId: item._id,
          quantity: item.cartQuantity,
        })),
        totalAmount: hasUnpricedItems ? 0 : totalAmount,
      };

      console.log("Placing order:", orderData);

      const response = await fetch(`${BASE_URL}/api/patient/order`, {
        method: "POST",
        headers: createAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();

      if (data.success) {
        // Clear cart and show success message
        setCart([]);
        setShowCart(false);
        alert("Order placed successfully! It will be processed by the admin.");

        // Refresh medicines to update quantities
        fetchMedicines();
      } else {
        throw new Error(data.message || "Failed to place order");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      alert(`Failed to place order: ${error.message}`);
    } finally {
      setIsOrdering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 text-lg">Loading medicine store...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => (window.location.href = "/patient-dash")}
                className="hover:bg-slate-100 gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shadow-sm">
                  <Pill className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    Medicine Store
                  </h1>
                  <p className="text-muted-foreground text-sm">Browse and order medicines for your improved health</p>
                </div>
              </div>
            </div>

            {/* Cart Button */}
            {/* Cart Button */}
            <Button
              onClick={() => setShowCart(true)}
              className="relative flex items-center gap-2 bg-primary hover:bg-primary/90 shadow-sm"
              size="lg"
            >
              <ShoppingCart className="w-5 h-5" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-background shadow-sm">
                  {getTotalItems()}
                </span>
              )}
              <span className="hidden sm:inline font-medium">Cart</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search medicines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full bg-background"
              />
            </div>
            <Button
              onClick={fetchMedicines}
              disabled={loading}
              variant="outline"
              className="flex items-center gap-2"
            >
              {loading ? (
                <Loader className="w-4 h-4 animate-spin" />
              ) : (
                <Package className="w-4 h-4" />
              )}
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Medicine Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error ? (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-destructive text-lg mb-4">{error}</p>
            <Button
              onClick={fetchMedicines}
              variant="default"
            >
              Try Again
            </Button>
          </div>
        ) : filteredMedicines.length === 0 ? (
          <div className="text-center py-12">
            <Pill className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No medicines found</p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="mt-2 text-blue-600 hover:text-blue-800"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMedicines.map((medicine, index) => (
              <Card
                key={medicine._id}
                className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl border-border bg-card/50 hover:bg-card"
              >
                 <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                      <Pill className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col gap-2 items-end">
                      {!medicine.inStock && (
                        <Badge variant="destructive">
                            {isExpired(medicine.expiryDate)
                            ? "Expired"
                            : "Out of Stock"}
                        </Badge>
                      )}
                      {medicine.expiryWarning !== null &&
                        medicine.expiryWarning <= 30 &&
                        medicine.expiryWarning > 0 && (
                          <Badge variant="warning" className="bg-yellow-500/15 text-yellow-700 hover:bg-yellow-500/25 border-yellow-200">
                            Expires in {medicine.expiryWarning} days
                          </Badge>
                        )}
                    </div>
                  </div>
                  <CardTitle className="mt-4 text-xl font-bold line-clamp-1" title={medicine.name}>
                    {medicine.name}
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 pb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted/50 p-2 rounded-lg flex flex-col">
                        <span className="text-xs text-muted-foreground">Stock</span>
                        <span className="font-semibold">{medicine.quantity} units</span>
                    </div>
                    <div className="bg-muted/50 p-2 rounded-lg flex flex-col">
                        <span className="text-xs text-muted-foreground">Expires</span>
                        <span className="font-semibold">{formatDate(medicine.expiryDate)}</span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex items-center justify-between pt-0">
                  <div>
                    {medicine.price ? (
                      <div className="flex flex-col">
                        <span className="text-2xl font-bold text-primary">
                          ${medicine.price}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          per unit
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400 font-medium">TBD</span>
                    )}
                  </div>

                  {medicine.inStock ? (
                    getCartItemQuantity(medicine._id) > 0 ? (
                      <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => removeFromCart(medicine._id)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-bold text-sm">
                          {getCartItemQuantity(medicine._id)}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                          onClick={() => addToCart(medicine)}
                          disabled={getCartItemQuantity(medicine._id) >= medicine.quantity}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => addToCart(medicine)}
                        className="bg-primary hover:bg-primary/90"
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add to Cart
                      </Button>
                    )
                  ) : (
                    <Button disabled variant="secondary" size="sm">
                       {isExpired(medicine.expiryDate) ? "Expired" : "No Stock"}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 max-h-[100vh] overflow-hidden">
            <div className="p-10">
              {/* Cart Header */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Shopping Cart ({getTotalItems()} items)
                </h3>
                <button
                  onClick={() => setShowCart(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  ×
                </button>
              </div>

              {/* Cart Items */}
              <div className="space-y-4 max-h-80 overflow-y-auto mb-6">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Your cart is empty</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item._id}
                      className="flex items-center gap-4 p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Pill className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {item.name}
                        </h4>
                        {item.price ? (
                          <p className="text-sm text-gray-600">
                            ${item.price} each
                          </p>
                        ) : (
                          <p className="text-sm text-gray-500">Price TBD</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-medium px-2 min-w-[2rem] text-center">
                          {item.cartQuantity}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                          disabled={item.cartQuantity >= item.quantity}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Cart Footer */}
              {cart.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  {/* Show total only if there are items with prices */}
                  {cart.some((item) => item.price) && (
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-lg font-semibold text-gray-900">
                        Total:
                      </span>
                      <span className="text-xl font-bold text-green-600">
                        ${getTotalPrice()}
                      </span>
                    </div>
                  )}
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isOrdering}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isOrdering ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Place Order
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Your order will be sent to admin for processing
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineItem;
