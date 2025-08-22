import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppContext from "./context/AppContext";
import Home from "./pages/Home";
import { useState } from "react";

const AppContent = () => {
  const [invoiceData, setInvoiceData] = useState("");

  async function uploadImage(file) {
    try {
      const formData = new FormData();
      formData.append("document", file);

      const response = await fetch("https://billsage-backend.vercel.app/upload", {
        method: "POST",
        body: formData,
      });


      const data = await response.json();

      

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      
      setInvoiceData(data);

      return { success: true};

    } catch (error) {
      console.error("Upload Image Error:", error.message);
      return { success: false};
    }
  }

  async function updateInvoiceData(invoiceId, formData) {
    try {
      const response = await fetch(`https://billsage-backend.vercel.app/update/${invoiceId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update invoice data");
      }

      

      

      return { success: true};

    } catch (error) {
      console.error("Update Invoice Error:", error.message);
      return { success: false};
    }
  }

  return (
    <AppContext.Provider value={{ uploadImage, invoiceData, updateInvoiceData }}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
      </Routes>
    </AppContext.Provider>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
