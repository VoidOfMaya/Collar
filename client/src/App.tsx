import { useState } from 'react'

import './App.css'

function App() {
  const [count, setCount] = useState(0)
  return(
    <>
    <h1>Collar</h1>
    <form style={{border: '1px solid red', display: 'grid', padding: '10%'}}>
      signin
      <label htmlFor='email'>Email:</label>
      <input name='email' id='email' type='email' required min='8'></input>
      <label htmlFor='password'>Password:</label>
      <input name='password' id='password' type='password' required min='8'></input>
      <button>Log in</button>
    </form>
    
    <div
    onClick={async()=>{
      console.log("fetching google login")
      try{
{/*        const response = await fetch('http://localhost:3000/auth/google',{
          method: "GET",
          credentials: 'include'
        })
        if(!response.ok) throw new Error('could not recieve valid response')
        const result = await response.json();
      console.log(result);
*/}
      window.location.href = "http://localhost:3000/auth/google";
      }catch(err){
        console.log(err)
      }
    }}>Login with Google</div>
      
    <div
        onClick={()=>{
      
    }}>Login with Apple</div>
    </>
  )
}

export default App
