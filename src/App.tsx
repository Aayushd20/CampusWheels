import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { ScrollProgressBar, useScrollKinetic } from './components/ScrollEffects'
import { ToastStack } from './components/ToastStack'
import { MarketplaceProvider } from './context/MarketplaceContext'
import { AdminPage } from './pages/AdminPage'
import { AuthPage } from './pages/AuthPage'
import { CartPage } from './pages/CartPage'
import { HomeFeedPage } from './pages/HomeFeedPage'
import { InboxPage } from './pages/InboxPage'
import { ItemDetailPage } from './pages/ItemDetailPage'
import { LibraryPage } from './pages/LibraryPage'
import { MyListingsPage } from './pages/MyListingsPage'
import { PostListingPage } from './pages/PostListingPage'
import { UserPage } from './pages/UserPage'
import { WishlistPage } from './pages/WishlistPage'

function ScrollSyncDriver() {
  useScrollKinetic()
  return null
}

export function App() {
  return (
    <BrowserRouter>
      <MarketplaceProvider>
        <div className="campus-surface flex min-h-screen flex-col pb-16 lg:pb-0">
          <ScrollSyncDriver />
          <ScrollProgressBar />
          <Navbar />
          <main className="relative z-10 flex-1">
            <Routes>
              <Route path="/" element={<HomeFeedPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/items/:id" element={<ItemDetailPage />} />
              <Route path="/post" element={<PostListingPage />} />
              <Route path="/edit/:id" element={<PostListingPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/user" element={<UserPage />} />
              <Route path="/inbox" element={<InboxPage />} />
              <Route path="/inbox/:conversationId" element={<InboxPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/my-listings" element={<MyListingsPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <footer className="border-t border-[#D4C4A8] bg-[#FFFEF9] py-4 text-center text-xs font-medium text-[#415A77]">
            CampusWheels · RSCOE
          </footer>
          <ToastStack />
        </div>
      </MarketplaceProvider>
    </BrowserRouter>
  )
}

export default App
