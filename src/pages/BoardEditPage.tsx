import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

type BoardDetail = {
    boardBno: number;
    boardTitle: string;
    boardContent: string;
    userId: string;
    createdAt: string;
};

export default function BoardEditPage(){
    const {boardBno} = useParams();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const[msg, setMsg] = useState("");

    //들어오면 상세 조회 해서 input  기본값 채우기 
    useEffect(()=>{
        const load = async ()=>{
            if(!boardBno) return;

            const res = await fetch(`/api/boards/${boardBno}`,{
                method:"GET",
                credentials:"include",
            });

            if(!res.ok){
                setMsg("게시글을 불러오지 못했습니다.");
                return;
            }

            const data = (await res.json()) as BoardDetail;
            setTitle(data.boardTitle);
            setContent(data.boardContent);

        };
        load();
    },[boardBno]);

    //저장(수정)
    const onSubmut = async (e: React.FormEvent) =>{
        e.preventDefault();
        setMsg("");

        if(!boardBno) return;

        const res = await fetch(`/api/boards/${boardBno}`,{
            method:"PUT",
            credentials: "include",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                boardTitle: title,
                boardContent: content,
            }),
        
        });
        if(res.status === 403){
            setMsg("수정 권한이 없습니다.");
            return;
        }
        if(!res.ok){
            setMsg("수정 실패");
            return;
        }
        //성공하면 상세로 이동
        navigate(`/board/${boardBno}`);
    };
    return(
        <div style={{display: "grid",gap:12}}>
            <h1>게시글 수정</h1>
            {msg && <p>{msg}</p>}

            <form onSubmit={onSubmut} style={{display: "grid", gap: 12, maxWidth: 520}}>
                  <div style={{ display: "grid", gap: 6 }}>
                    <label>제목</label>
                    <input value={title} onChange={(e)=> setTitle(e.target.value)} />
                  </div>


             <div style={{ display: "grid", gap: 6 }}>
                <label>내용</label>
                <textarea 
                rows={10}
                value={content}
                onChange={(e)=> setContent(e.target.value)} />
             </div>

             <div style={{ display: "flex", gap: 8 }}>
                <button type="submit">저장</button>
                <button type="button" onClick={() => navigate(`/board/${boardBno}`)}>취소</button>
             </div>


            </form>
        </div>
    );
}