import { useState } from "react";
import bgImage from "./pic.jpeg";

// ✅ IMPORT LOCAL IMAGES
import riceImg from "./images/rice.jpg";
import wheatImg from "./images/wheat.jpg";
import maizeImg from "./images/maize.jpg";
import chickpeaImg from "./images/chickpea.jpg";
import defaultImg from "./images/default.jpg";

/* ---------------- CONFIG ---------------- */
const fieldConfig = {
  N: { label: "Nitrogen", unit: "kg/ha" },
  P: { label: "Phosphorus", unit: "kg/ha" },
  K: { label: "Potassium", unit: "kg/ha" },
  temperature: { label: "Temperature", unit: "°C" },
  humidity: { label: "Humidity", unit: "%" },
  ph: { label: "Soil pH", unit: "" },
  rainfall: { label: "Rainfall", unit: "mm" }
};

// ✅ LOCAL IMAGES
const cropImages = {
  rice: riceImg,
  wheat: wheatImg,
  maize: maizeImg,
  chickpea: chickpeaImg,
  default: defaultImg
};

const cropExplanations = {
  rice: "Best for high humidity and rainfall.",
  wheat: "Ideal for moderate temperature and nutrients.",
  maize: "Thrives in warm climate and moderate rain.",
  chickpea: "Suitable for slightly dry conditions and balanced soil.",
  default: "Recommended based on soil and climate."
};

/* ---------------- ANIMATIONS ---------------- */
const globalStyles = `
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
`;

function App() {
  const [formData, setFormData] = useState({
    N: 90, P: 40, K: 40,
    temperature: 25, humidity: 80,
    ph: 6.5, rainfall: 200
  });

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult("");

    try {
      const res = await fetch("https://crop-recommendation-backend-wswr.onrender.com/predict", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(
          Object.fromEntries(
            Object.entries(formData).map(([k,v]) => [k, Number(v)])
          )
        )
      });

      const data = await res.json();
      setResult(data.prediction[0]);
    } catch {
      setResult("Error");
    }

    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <style>{globalStyles}</style>

      {/* HEADER */}
      <div style={styles.navbar}>
        🌱 Smart Crop Advisor
      </div>

      <div style={styles.main}>

        {/* LEFT PANEL */}
        <div style={styles.formCard}>
          <h3>🌾 Soil Nutrients</h3>

          <div style={styles.grid}>
            {["N","P","K"].map((key) => (
              <InputField key={key} fieldKey={key} formData={formData} handleChange={handleChange}/>
            ))}
          </div>

          <h3>🌦️ Environment</h3>

          <div style={styles.grid}>
            {["temperature","humidity","ph","rainfall"].map((key) => (
              <InputField key={key} fieldKey={key} formData={formData} handleChange={handleChange}/>
            ))}
          </div>

          <button style={styles.button} onClick={handleSubmit}>
            {loading ? "Analyzing..." : "Predict Crop"}
          </button>
        </div>

        {/* RIGHT PANEL */}
        <div style={styles.resultCard}>
          {!result && (
            <div style={styles.placeholder}>
              🌱 Enter details to get recommendation
            </div>
          )}

          {result && (
            <>
              <img
                src={cropImages[result.toLowerCase()] || cropImages.default}
                alt={`${result} crop`}
                style={styles.image}
              />
              <h2>{result}</h2>
              <p>{cropExplanations[result.toLowerCase()]}</p>
            </>
          )}
        </div>

      </div>
    </div>
  );
}

/* INPUT */
function InputField({ fieldKey, formData, handleChange }) {
  return (
    <div>
      <label>{fieldConfig[fieldKey].label}</label>
      <input
        type="number"
        name={fieldKey}
        value={formData[fieldKey]}
        onChange={handleChange}
        style={styles.input}
      />
    </div>
  );
}

/* STYLES */
const styles = {
  page: {
    minHeight: "100vh",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    padding: "20px",
    fontFamily: "Segoe UI"
  },

  navbar: {
    background: "#2e7d32",
    color: "white",
    padding: "15px",
    fontSize: "20px",
    borderRadius: "10px",
    marginBottom: "20px"
  },

  main: {
    display: "flex",
    gap: "20px"
  },

  formCard: {
    flex: 1,
    background: "rgba(255,255,255,0.9)",
    padding: "20px",
    borderRadius: "12px"
  },

  resultCard: {
    flex: 1,
    background: "rgba(255,255,255,0.9)",
    padding: "20px",
    borderRadius: "12px",
    textAlign: "center"
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2,1fr)",
    gap: "10px",
    marginBottom: "15px"
  },

  input: {
    width: "100%",
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc"
  },

  button: {
    width: "100%",
    padding: "12px",
    background: "#43a047",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer"
  },

  image: {
    width: "100%",
    height: "220px",
    objectFit: "cover",
    borderRadius: "10px",
    marginBottom: "10px"
  },

  placeholder: {
    color: "#777",
    marginTop: "50px"
  }
};

export default App;