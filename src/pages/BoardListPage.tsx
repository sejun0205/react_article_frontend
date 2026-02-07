import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type BoardListItem ={
    boardBno : number;
    boardTitle: string;
    userId: string;
    createdAt:string;
};

export default function BoardListPage(){
    const [list, setList] = useState<BoardListItem[]>([]);
    const [msg, setMsg] = useState("");

    useEffect(()=>{
        const load = async ()=>{
            setMsg("");
            try{
                const res = await fetch("/api/boards",{
                    method:"GET",
                    credentials:"include",

                });

                if(!res.ok){
                    setMsg("목록 조회 실패");
                    return;
                }
                const data = (await res.json()) as BoardListItem[];
                setList(data);

            }catch(e){
                setMsg("네트워크 오류");
            }
        };
        load();
    }, []);

    return(
        <div>
            <h1>게시물 목록</h1>
            {msg && <p>{msg}</p>}

            <table border={1} cellPadding={8} style={{borderCollapse:"collapse", width:"100"}}>
                <thead>
                <tr>
                    <th>글번호</th>
                    <th>제목</th>
                    <th>작성자</th>
                    <th>작성일</th>
                </tr>
                </thead>

                
                <tbody>
                    {list.map((item)=>(
                        <tr key={item.boardBno}>
                            <td>{item.boardBno}</td>
                            <td>
                                <Link to={`/board/${item.boardBno}`}>{item.boardTitle}</Link>
                            </td>
                            <td>{item.userId}</td>
                            <td>{item.createdAt ? item.createdAt :"-"}</td>
                        </tr>
                    ))}
                    {list.length === 0 &&(
                        <tr>
                            <td colSpan={4} style={{textAlign:'center'}}>
                                게시글이 없습니다.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}