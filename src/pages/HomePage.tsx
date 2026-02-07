import { useNavigate, useOutletContext } from "react-router-dom";

type RootContext = { loginId: string };

export default function HomePage() {
  const navigate = useNavigate();
  const { loginId } = useOutletContext<RootContext>();

  return (
    <div>
      <h1>메인 페이지</h1>
      <button onClick={()=> navigate("/boardWrite")}>글쓰기</button>
      <button onClick={()=> navigate("/boards")}>글 목록 </button>

      {!loginId && (
        <button onClick={() => navigate("/signup")}>회원 가입</button>
      )}
    </div>
  );
}
