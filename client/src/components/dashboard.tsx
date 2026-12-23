import { useState } from "react";
import Overview from "./overview";
import Trips from "./trips";
import Destinations from "./destinations";
import Calendar from "./calendar";
import ToDoList from "./toDoList";
import Expenses from "./expenses";

type DashboardProps = {
  email: string;
  onLogout: () => void | Promise<void>;
};

type Section =
  | "overview"
  | "trips"
  | "destinations"
  | "calendar"
  | "todos"
  | "expenses";

const navigation: {
  id: Section;
  label: string;
  icon: string;
}[] = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "trips", label: "My Trips", icon: "✈" },
  { id: "destinations", label: "Destinations", icon: "◎" },
  { id: "calendar", label: "Calendar", icon: "▦" },
  { id: "todos", label: "To-Do List", icon: "☑" },
  { id: "expenses", label: "Expenses", icon: "$" },
];

const sectionTitles: Record<Section, string> = {
  overview: "Your travel overview",
  trips: "My Trips",
  destinations: "Destinations",
  calendar: "My Calendar",
  todos: "My To-Do List",
  expenses: "My Expenses",
};

export default function Dashboard({
  email,
  onLogout,
}: DashboardProps) {
  const [activeSection, setActiveSection] =
    useState<Section>("overview");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function navigate(section: Section) {
    setActiveSection(section);
    setMobileMenuOpen(false);
  }

  function renderPage() {
    switch (activeSection) {
      case "overview":
        return <Overview />;

      case "trips":
        return <Trips />;

      case "destinations":
        return <Destinations />;

      case "calendar":
        return <Calendar />;

      case "todos":
        return <ToDoList />;

      case "expenses":
        return <Expenses />;

      default:
        return <Overview />;
    }
  }

  return (
    <div className="dashboard">
      {mobileMenuOpen && (
        <button
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <h2>jennly.</h2>
          <p>YOUR TRAVEL COMPANION</p>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${
                activeSection === item.id ? "active" : ""
              }`}
              onClick={() => navigate(item.id)}
            >
              <span className="sidebar-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            Signed in as
            <br />
            <strong>{email}</strong>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={() => void onLogout()}
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-welcome">
              YOUR LITTLE SPACE TO PLAN AND EXPLORE
            </p>

            <h1>{sectionTitles[activeSection]}</h1>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "13px",
            }}
          >

            <button
              type="button"
              className="mobile-menu-button"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() =>
                setMobileMenuOpen(!mobileMenuOpen)
              }
            >
              ☰
            </button>
          </div>
        </header>

        <div className="page-content">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
