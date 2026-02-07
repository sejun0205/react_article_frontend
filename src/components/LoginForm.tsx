import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginForm() {
  const [userId, setUserId] = useState("");
  const [userPwd, setUserPwd] = useState("");
  const [msg, setMsg] = useState<string>("");
  const navigate = useNavigate();

  const resetForm = () => {
    setUserId("");
    setUserPwd("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", //  세션 쿠키 저장/전송
        body: JSON.stringify({ userId, userPwd }),
      });

      if (!res.ok) {
        const text = await res.text(); // 백엔드가 문자열로 주니까 text
        setMsg(text || `로그인 실패 (HTTP ${res.status})`);

        //새로고침
        resetForm();

        //메시지도 1.5초뒤에 자동으로 지우기 
        setTimeout(() => setMsg(""), 1500);
        
        return;
      }

      // 성공: "로그인 성공"
      const text = await res.text();
      setMsg(text);

      //  성공하면 메인으로 이동
      navigate("/");
    } catch (err) {
      setMsg("네트워크 오류: " + (err as Error).message);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <label>아이디</label>
        <input value={userId} onChange={(e) => setUserId(e.target.value)} />
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label>비밀번호</label>
        <input type="password" value={userPwd} onChange={(e) => setUserPwd(e.target.value)} />
      </div>

      <button type="submit">로그인</button>

      {msg && <p>{msg}</p>}
    </form>
  );
}
