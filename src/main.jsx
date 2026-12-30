import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import Kalkan from './Kalkan.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Kalkan><App /></Kalkan>
  </React.StrictMode>,
)
