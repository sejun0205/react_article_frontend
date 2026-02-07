import { Outlet,Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";

export default function RootLayout(){
    const [loginId, setLoginId] = useState<string>("");
    const location = useLocation();


  const fetchSessionUser= ()=>{
    fetch("/api/session-user", {credentials: "include"})
    .then((res) => res.text())
    .then((text) => setLoginId(text))
    .catch(() => setLoginId(""));
  };

    useEffect(()=>{
      fetchSessionUser();
    },[location.pathname]);

    const onLogout = async () =>{
      try{
        const res = await fetch("/api/logout",{
          method: "POST",
          credentials: "include",
        });
        if(!res.ok){
          alert("로그아웃 실패");
          return;
        }

        //ui 즉시 반영
        setLoginId("");
      }catch (e){
        alert("네트워크 오류");
      }
    };

    return(

        <div style={{ padding: 24}}>
              <header style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <Link to="/">Home</Link>

        {loginId ? (
          <div style={{display:"flex",gap: 12, alignItems: "center"}}>
               <span>{loginId}님 환영합니다</span>
               <button onClick={onLogout}>로그 아웃 </button>
          </div>
       
        ) : (
          <div style={{ display: "flex", gap: 12 }}>
            <Link to="/signup">회원가입</Link>
            <Link to="/login">로그인</Link>
          </div>
        )}
               
            </header>
            {/* loginId를 하위 페이지에 전달  */}
            <Outlet context={{loginId}} />
            

        </div>
    );
}