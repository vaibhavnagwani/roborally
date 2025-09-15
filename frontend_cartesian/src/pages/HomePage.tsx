import { useNavigate } from "react-router-dom";

export default function Home() {
    
    const navigate = useNavigate();

    return (
      <div className="p-6 text-center">
        <h1 className="text-3xl font-bold">🏠 Home Page</h1>
        <button onClick={() => navigate("/")} className="mt-6 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
            Go Back to Index!
        </button>
      </div>

      
    );
  }