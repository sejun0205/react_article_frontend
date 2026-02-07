import { useState } from "react";
import { useNavigate } from "react-router-dom";

type SignupFormValues ={
    userId: string;
    userPwd: string;
};

export default function SignupForm(){
    const [values, setValues] = useState<SignupFormValues>({
        userId: "",
        userPwd: "",
    });

    const navigator = useNavigate();

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        setValues((prev) => ({ ...prev, [name]: value }));
    
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

         try{
            const res= await fetch("/api/signup", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    userId: values.userId,
                    userPwd: values.userPwd,
                }),
            });
            if(!res.ok){
                alert('회원가입 실패');
                return;
            }
            const result =  await res.json(); 
            if(result === 1){
                alert("회원가입 성공");
                navigator("/");
            }else{
                alert("회원가입 실패")
            }
         }catch(err){
            alert("네트워크 오류");
         }
    };

    return(
        <form onSubmit={onSubmit} style={{display: "grid", gap: 12, maxWidth: 360}}>
            <div style={{display: "grid", gap: 6}}>
                <label htmlFor="userId">아이디</label>
                <input 
                id="userId"
                name="userId"
                value={values.userId}
                onChange={onChange}
                placeholder="아이디를 입력하세요."
                />
            </div>

            <div style={{display: "grid", gap: 6}}>
                <label htmlFor="userPwd">비밀번호</label>
                <input 
                id="userPwd" 
                name="userPwd"
                type="password"
                value={values.userPwd}
                onChange={onChange}
                placeholder="비밀번호를 입력하세요"
                />
            </div>

            <button type="submit">회원가입</button>


        </form>
    );
}