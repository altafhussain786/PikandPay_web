export type Lang = "en" | "sw";
const EN = {
  free: "Free delivery on orders over TZS 50,000", cash: "Pay cash when it arrives", fast: "30–45 min delivery in Dar es Salaam",
  deliverTo: "Deliver to", search: "Search for milk, rice, oranges…", searchBtn: "Search", signIn: "Sign in", account: "Account", cart: "Cart",
  shopByCategory: "Shop by category", seeAll: "See all", deals: "Today's deals", add: "Add", added: "Added to cart", outOfStock: "Out of stock",
  yourCart: "Your cart", emptyCart: "Your cart is empty", emptyCartHint: "Add a few things you love and they will wait for you here.", subtotal: "Subtotal",
  checkout: "Checkout", continueShopping: "Continue shopping", delivery: "Delivery", total: "Total", placeOrder: "Place order", orders: "My orders",
  signOut: "Sign out", home: "Home", categories: "Categories", all: "All", sortBy: "Sort by", inStockOnly: "In stock only", loadMore: "Show more",
  free2: "Free", payCash: "Cash on delivery", welcome: "Welcome back", yourDetails: "Your details",
} as const;
const SW: Record<keyof typeof EN, string> = {
  free: "Usafirishaji bure kwa oda zaidi ya TZS 50,000", cash: "Lipa pesa taslimu mzigo ukifika", fast: "Uwasilishaji ndani ya dakika 30–45 Dar es Salaam",
  deliverTo: "Peleka", search: "Tafuta maziwa, mchele, machungwa…", searchBtn: "Tafuta", signIn: "Ingia", account: "Akaunti", cart: "Kikapu",
  shopByCategory: "Nunua kwa kundi", seeAll: "Ona yote", deals: "Ofa za leo", add: "Ongeza", added: "Imeongezwa kwenye kikapu", outOfStock: "Imeisha",
  yourCart: "Kikapu chako", emptyCart: "Kikapu chako kiko tupu", emptyCartHint: "Ongeza vitu unavyopenda, vitakusubiri hapa.", subtotal: "Jumla ndogo",
  checkout: "Lipa", continueShopping: "Endelea kununua", delivery: "Usafirishaji", total: "Jumla", placeOrder: "Weka oda", orders: "Oda zangu",
  signOut: "Toka", home: "Mwanzo", categories: "Makundi", all: "Yote", sortBy: "Panga kwa", inStockOnly: "Vilivyopo tu", loadMore: "Onyesha zaidi",
  free2: "Bure", payCash: "Lipa unapopokea", welcome: "Karibu tena", yourDetails: "Taarifa zako",
};
export const DICT = { en: EN, sw: SW } as const;
export type Key = keyof typeof EN;
