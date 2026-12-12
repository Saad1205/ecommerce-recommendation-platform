
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";


const Layout = () => {

  return (

    <div className="app-shell">

      <Navbar />


      <main className="main-content">

        <div className="container">

          <Outlet />

        </div>

      </main>


      <Footer />

    </div>

  );

};


export default Layout;
