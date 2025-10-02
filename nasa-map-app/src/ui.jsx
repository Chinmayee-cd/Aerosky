import React,{useState} from 'react';

export default function EarthdataLanding(){
    const [username,setUsername]=useState("");
    const [password,setPassword]=useState("");
    const [date,setDate]=useState("");

    const handleDownload=async()=>{
        const res=await fetch('/api/nasa_download',{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({username,password,date})
        });
        const data=await res.json();
        window.open(data.overlayURL);
        window.open(data.ncUrl);
    };
    return(
        <div style={{margin:40}}>
            <h2>Embiggen your eyes!</h2>
            <a href="https://urs.earthdata.nasa.gov/users/new" target="_blank" rel="noopener noreferrer" style={{marginBottom:16}}>
                <button>Create Earthdata Account</button>
            </a>
            <div>
                <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Earthdata Username"/>
                <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Earthdata Password"/>
                <input type="date" value={date} onChange={e=>setDate(e.target.value)} placeholder="Date"/>
                <button onClick={handleDownload}>Download and Visualize</button> 
            </div>
        </div>
    );
}
