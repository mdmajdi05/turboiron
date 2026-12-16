"use client";
import { useEffect } from "react";
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){
  useEffect(()=>{ /* Detailed errors stay in the server logs, not in the public page. */ },[]);
  return <div className="page-shell"><div className="container"><div className="empty-state"><h1>Something went wrong</h1><p>The page could not be loaded. Please try again.</p><button className="button button-primary" type="button" onClick={()=>reset()}>Retry</button></div></div></div>;
}
