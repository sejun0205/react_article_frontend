import LoginForm from "../components/LoginForm";
import { useNavigate } from "react-router-dom";

export default function LoginPage(){
    const navigate = useNavigate();
    return(
        <div>

        <h1>로그인</h1>
       <LoginForm />
       <br />
       회원이신가요? :  <button onClick={() => navigate("/signup")}>회원 가입</button>
        </div>
    )
}