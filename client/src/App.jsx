import { useEffect, useState } from 'react';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CategoryFilter from './components/CategoryFilter';
import MenuList from './components/MenuList';
import OrderPanel from './components/OrderPanel';
import AdminDashboard from './components/AdminDashboard';
import AdminLogin from './components/AdminLogin';
import Footer from './components/Footer';

const API_BASE_URL = 'http://localhost:4000';

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchMenu() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/menu`);
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      const data = await response.json();
      setDishes(data);
    } catch (err) {
      setError(
        'Could not connect to the menu server (http://localhost:4000). Please make sure Express and MySQL are running.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMenu();
  }, []);

  function handleToggleView() {
    setIsAdmin(!isAdmin);
    fetchMenu();
  }

  const categories = ['All', ...new Set(dishes.map((dish) => dish.category))];

  const filteredDishes =
    selectedCategory === 'All'
      ? dishes
      : dishes.filter((dish) => dish.category === selectedCategory);

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar isAdmin={isAdmin} onToggleView={handleToggleView} />

        {!isAdmin && (
          <Hero
            badge="Hot Off The Griddle"
            title="Smashed Beef, Crispy Zingers &"
            highlight="Mini Sliders"
            subtitle="Order freshly seared smash burgers, crunchy chicken zingers, cheese-loaded fillets, and trio sliders straight from our kitchen."
          />
        )}

        <main className="max-w-6xl w-full mx-auto px-4 py-8 flex-1">
          {isAdmin ? (
            adminUser && adminUser.role === 'admin' ? (
              <AdminDashboard
                apiBaseUrl={API_BASE_URL}
                dishes={dishes}
                menuLoading={loading}
                menuError={error}
                onMenuChange={fetchMenu}
                adminUser={adminUser}
                onLogout={() => setAdminUser(null)}
              />
            ) : (
              <AdminLogin
                apiBaseUrl={API_BASE_URL}
                onLoginSuccess={(user) => setAdminUser(user)}
              />
            )
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <section className="lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-2xl font-bold text-[#1C1917]">
                    Our Menu
                  </h2>
                  {!loading && !error && (
                    <span className="text-xs font-semibold text-[#57534E]">
                      Showing {filteredDishes.length} dishes
                    </span>
                  )}
                </div>

                {!loading && !error && (
                  <CategoryFilter
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                  />
                )}

                <MenuList
                  dishes={filteredDishes}
                  loading={loading}
                  error={error}
                  onRetry={fetchMenu}
                />
              </section>

              <OrderPanel apiBaseUrl={API_BASE_URL} />
            </div>
          )}
        </main>

        <Footer />
      </div>
    </CartProvider>
  );
}
