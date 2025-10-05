import React, { useState } from "react";
import ZoomableMap from "./zoom";
import EarthdataLanding from "./ui";

function App() {
  const [showMap, setShowMap] = useState(false);
  const handleShowMap = () => setShowMap(true);

  return (
    <div className="App">
      {!showMap ? (
        <EarthdataLanding onSuccess={handleShowMap} />
      ) : (
        <ZoomableMap />
      )}
    </div>
  );
}

export default App;
