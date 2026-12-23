import Overview from "./overview";

type DashboardProps = {
  email: string;
  onLogout: () => void;
};

export default function Dashboard({
  email,
  onLogout,
}: DashboardProps) {
  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Jennly</h2>
        <p>YOUR TRAVEL PLANNER</p>

        <nav>
          <a href="#overview">Overview</a>
          <a href="#trips">My Trips</a>
          <a href="#destinations">Destinations</a>
          <a href="#calendar">Calendar</a>
          <a href="#tasks">To-do List</a>
          <a href="#expenses">Expenses</a>
        </nav>

        <button onClick={onLogout}>Log Out</button>
      </aside>

      <main className="dashboard-content">
        <header>
          <p>Welcome back,</p>
          <h1>Let's plan your next adventure.</h1>
          <p>{email}</p>
        </header>

        <section id="overview">
          <Overview />
        </section>

        <section id="trips">
          <h2>My Trips</h2>
          <p>Your upcoming and past trips will appear here.</p>
        </section>

        <section id="destinations">
          <h2>Destinations</h2>
          <p>Keep track of the places you want to explore.</p>
        </section>

        <section id="calendar">
          <h2>Calendar</h2>
          <p>Your travel dates and deadlines will appear here.</p>
        </section>

        <section id="tasks">
          <h2>To-do List</h2>
          <p>Keep track of everything you need to do before your trips.</p>
        </section>

        <section id="expenses">
          <h2>Expenses</h2>
          <p>Track your travel spending and budgets.</p>
        </section>
      </main>
    </div>
  );
}
