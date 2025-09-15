import React from 'react';
import logo from './logo.svg';
import './App.css';

import Gamify from 'pages/Game';

import {Routes, Route, useNavigate, Link} from "react-router-dom"

export default function App() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center">
      {/* Buttons */}
      <Routes>
        <Route path="/" element={
          <div className="space-x-7 mb-8 grid grid-cols-1 border border-black relative px-6 py-3">
            <button
            className='rounded-lg bg-stone-300 px-2 py-1 hover:bg-stone-400'
            onClick={()=> navigate("/game")}
            >
              Enter Game!
              
            </button>
          </div>
          }>

        </Route>
        <Route path="/game" element={<Gamify />} />
      </Routes>
    </div>
  );
}

