import { Link } from "react-router-dom";
import SignupForm from "../components/SignupForm";

export default function SignupPage(){
    return(
        <div>
            <h1>회원가입</h1>
            <SignupForm />
            <div style={{marginTop: 16}}>
            <Link to="/">메인 페이지</Link>
            </div>
        </div>
    );
}