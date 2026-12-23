import Overview from "./overview";
import Trips from "./trips";
import Destinations from "./destinations";
import Calendar from "./calendar";
import ToDoList from "./toDoList";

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
          <Trips />
        </section>

        <section id="destinations">
          <Destinations />
        </section>

        <section id="calendar">
          <Calendar />
        </section>

        <section id="tasks">
          <ToDoList />
        </section>

        <section id="expenses">
          <h2>Expenses</h2>
          <p>Track your travel spending and budgets.</p>
        </section>
      </main>
    </div>
  );
}
