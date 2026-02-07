import { useState } from "react";
import { useNavigate } from "react-router-dom";

type BoardWriteValues = {
  boardTitle: string;
  boardContent: string;
};

export default function BoardWriteForm() {
  const [values, setValues] = useState<BoardWriteValues>({
    boardTitle: "",
    boardContent: "",
  });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");

    // 간단 검증(선택)
    if (!values.boardTitle.trim() || !values.boardContent.trim()) {
      setMsg("제목과 내용을 입력하세요.");
      return;
    }

    const res = await fetch("/api/boardWrite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // 세션 쿠키 포함 (핵심)
      body: JSON.stringify(values), // userBno는 보내지 않음(서버가 세션에서 넣음)
    });

    if (res.status === 401) {
      setMsg("로그인이 필요합니다.");
      navigate("/login"); // 원하면 자동 이동
      return;
    }

    if (!res.ok) {
      setMsg("글쓰기 실패 (HTTP " + res.status + ")");
      return;
    }

    const result = await res.json(); // 백엔드가 숫자 반환(1 성공)
    if (result === 1) {
      alert("등록 완료!");
      navigate("/"); // 또는 목록 페이지로 이동
    } else {
      setMsg("등록 실패 (result=" + result + ")");
    }
  };

  return (
   <form onSubmit={onSubmit} style={{display:"grid", gap: 12, maxWidth: 520}}>
    <div style={{display: "grid",gap: 6}}>
        <label>제목</label>
        <input 
        name="boardTitle"
        value={values.boardTitle}
        onChange={onChange}
        placeholder="제목"
        />
    </div>

    <div style={{display:"grid" , gap: 6}}>
        <label>내용</label>
        <textarea 
        name="boardContent"
        value={values.boardContent}
        onChange={onChange}
        placeholder="내용"
        />

    </div>
    <button type="submit">등록</button>
    {msg && <p>msg</p>}
   </form>
  );
}
