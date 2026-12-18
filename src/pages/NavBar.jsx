import HeaderBar from "../components/HeaderBar"
import ImageUpscaler from "../components/ImageUpscaler"
import { useState } from "react";
import './NavBar.css'


function NavBar() {
  const [page, setPage] = useState("home"); // Manage active page

  return (
    <div>
      
      {page === "upscaler" && <ImageUpscaler />}
    </div>
  );
}

export default NavBar;
