import { useContext, useState, useEffect } from "react";
import AppContext from "../context/AppContext";

const Home = () => {
  const { uploadImage, invoiceData, updateInvoiceData } = useContext(AppContext);

  const [file, setFile] = useState(null);
  const [aiSummary, setAiSummary] = useState("");
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    date: "",
    customerName: "",
    totalAmount: ""
  });

  const [isVisibleForm, setIsVisibleForm] = useState(false);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [loadingConfirm, setLoadingConfirm] = useState(false);

  useEffect(() => {
    if (invoiceData) setFormData(invoiceData);
  }, [invoiceData]);

  const handleChange = (e) => {
    const { value, name } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleForm1 = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please upload a file");

    setLoadingUpload(true);
    setAiSummary("");

    try {

        const result = await uploadImage(file);
      if (result.success) {
        setIsVisibleForm(true);
      } else {
        alert("Upload failed");
        setIsVisibleForm(false);
      }
        
    } catch (error) {

         console.error("Upload error:", error);
      alert("Upload failed");
        
    } finally {
      setLoadingUpload(false);
    }


  };

  const handleForm2 = async (e) => {
    e.preventDefault();
    if (!invoiceData?._id) return;

    setLoadingConfirm(true);

    try {

        const result = await updateInvoiceData(invoiceData._id, formData);

    if (!result.success) {
      alert("Update failed");
      return;
    }

    setIsVisibleForm(false);

    const res = await fetch(`https://billsage-backend.vercel.app/summary/${invoiceData._id}`, { method: "POST" });
      const data = await res.json();
      setAiSummary(data.aiSummary || "No summary generated.");

        
    } catch (error) {
      console.error("AI summary fetch error:", error);
      setAiSummary("Error generating AI summary.");
    } finally{

         setLoadingConfirm(false);
    }
  };

  return (
    <div className="container my-5">
      <h2 className="mb-4">Upload Invoice</h2>

      <form onSubmit={handleForm1} className="mb-4">
        <input
          type="file"
          accept=".pdf, image/jpeg, image/png"
          className="form-control mb-3"
          onChange={(e) => setFile(e.target.files[0])}
        />

             <button type="submit" className="btn btn-primary w-100" disabled={loadingUpload}>
            {loadingUpload && <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>}
            {loadingUpload ? "Uploading..." : "Upload"}
          </button>

      </form>

      {isVisibleForm && (
        <div>
          <h2 className="mb-4">Confirm Invoice Data</h2>

          <form onSubmit={handleForm2}>
            <div className="mb-3">
                <label className="form-label">Invoice Number</label>
                <input className="form-control" name="invoiceNumber" type="text" value={formData.invoiceNumber} onChange={handleChange}/> <br />

                <label className="form-label">Date</label>
                <input className="form-control" name="date" type="text" value={formData.date} onChange={handleChange} /> <br />

              <label className="form-label">Customer Name</label>
              <input className="form-control" name="customerName" type="text" value={formData.customerName} onChange={handleChange} /> <br />

               <label className="form-label">Total Amount</label>
               <input className="form-control" name="totalAmount" type="number" value={formData.totalAmount} onChange={handleChange} /> <br />

            </div>

                <button type="submit" className="btn btn-success w-100" disabled={loadingConfirm}>
                {loadingConfirm && <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>}
                {loadingConfirm ? "Confirming..." : "Confirm Data"}
              </button>
            </form>
                 </div>
      )}

      {aiSummary && (
        <div className="mt-4 p-3 border rounded bg-light">
          <h5>AI Summary</h5>
          <p>{aiSummary}</p>
        </div>
      )}
    </div>
  );
};

export default Home;
