import { useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";

type BoardDetail = {
  boardBno: number;
  boardTitle: string;
  boardContent: string;
  userId: string;
  createdAt: string;
};

type CommentItem = {
  commentBno: number;
  commentContent: string;
  userId: string;
  createdAt?: string; // DB에 created_at 없을 수도 있으니 optional
};

type RootContext = { loginId: string };

export default function BoardDetailPage() {
  const { boardBno } = useParams();
  const navigate = useNavigate();
  const { loginId } = useOutletContext<RootContext>();

  const [data, setData] = useState<BoardDetail | null>(null);
  const [msg, setMsg] = useState("");

  const [commentContent, setCommentContent] = useState("");
  const [commentMsg, setCommentMsg] = useState("");

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentsMsg, setCommentsMsg] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);

  const [editingCommentBno, setEditingCommentBno] = useState<number | null>(null);
  const [editCommentContent, setEditCommentContent] = useState("");

  // 댓글 목록 조회
  const loadComments = async (bno: string) => {
    setCommentsLoading(true);
    setCommentsMsg("");

    try {
      const res = await fetch(`/api/boards/${bno}/comments`, {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) {
        setCommentsMsg("댓글 조회 실패 (HTTP " + res.status + ")");
        setComments([]);
        return;
      }

      const json = (await res.json()) as CommentItem[];
      setComments(json);
    } catch {
      setCommentsMsg("댓글 네트워크 오류");
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  //  상세 + 댓글 함께 로드
  useEffect(() => {
    const load = async () => {
      setMsg("");
      setData(null);

      if (!boardBno) {
        setMsg("잘못된 접근입니다.");
        return;
      }

      try {
        const res = await fetch(`/api/boards/${boardBno}`, {
          method: "GET",
          credentials: "include",
        });

        if (res.status === 404) {
          setMsg("게시글을 찾을 수 없습니다.");
          return;
        }
        if (!res.ok) {
          setMsg("상세 조회 실패 (HTTP " + res.status + ")");
          return;
        }

        const json = (await res.json()) as BoardDetail;
        setData(json);

        // 댓글 목록도 같이 불러오기
        await loadComments(boardBno);
      } catch {
        setMsg("네트워크 오류");
      }
    };

    load();
  }, [boardBno]);

  if (msg) {
    return (
      <div>
        <p>{msg}</p>
        <button onClick={() => navigate("/boards")}>목록으로</button>
      </div>
    );
  }

  if (!data) return <div>로딩중.....</div>;

  const onDelete = async () => {
    const ok = window.confirm("정말 삭제할까요?");
    if (!ok) return;

    const res = await fetch(`/api/boards/${data.boardBno}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (res.status === 401) {
      alert("로그인이 필요합니다.");
      return;
    }
    if (res.status === 403) {
      alert("삭제할 권한이 없습니다."); 
      return;
    }
    if (!res.ok) {
      alert("삭제 실패");
      return;
    }

    navigate("/boards");
  };

  
  const onSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentMsg("");

    if (!commentContent.trim()) {
      setCommentMsg("댓글 내용을 입력하세요.");
      return;
    }

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardBno: data.boardBno,
          commentContent: commentContent.trim(),
        }),
      });

      if (res.status === 401) {
        setCommentMsg("로그인이 필요합니다.");
        return;
      }
      if (!res.ok) {
        setCommentMsg("댓글 등록 실패 (HTTP " + res.status + ")");
        return;
      }

      setCommentContent("");
      setCommentMsg("댓글이 등록되었습니다.");

      await loadComments(String(data.boardBno));
    } catch {
      setCommentMsg("네트워크 오류");
    }
  };

  const startEditComment = (coomentBno: number, content: string)=>{
    setEditingCommentBno(coomentBno);
    setEditCommentContent(content);
  };

  const cancleEditComment = () => {
    setEditingCommentBno(null);
    setEditCommentContent("");
  };

  const submitEditComment = async (commentBno : number) =>{
    if(!editCommentContent.trim()){
      alert("댓글 내용을 입력하세요.");
      return;
    }

    try{
      const res = await fetch(`/api/comments/${commentBno}`,{
        method:"PUT",
        credentials:"include",
        headers:{"Content-Type": "application/json"},
        body:JSON.stringify({
          commentContent: editCommentContent.trim(),
        }),
      });

      if(res.status === 401){
        alert("로그인이 필요합니다.");
        return;
      }
      if(res.status ===403){
        alert("수정 권한이 없거나 댓글이 없습니다.");
        return;
      }
      if(!res.ok){
        alert("댓글 수정 실패");
        return;
      }
      //성공후 목록 재 조회
      if(boardBno){
        await loadComments(boardBno);
      }
      alert("댓글이 수정되었습니다.");
      cancleEditComment();
    }catch{
      alert("네트워크 오류");
    }
  };

  const onDeleteComment = async (commentBno: number) => {
    const ok = window.confirm("댓글을 삭제할까요?");
    if(!ok) return;

    try{
      const res = await fetch(`/api/comments/${commentBno}`,{
        method:"DELETE",
        credentials : "include",
      });
      
      if(res.status === 401){
        alert("로그인이 필요합니다.");
        return;
      }
      if(!res.ok){
        alert("댓글 삭제 실패");
        return;
      }
      
      //수정 중이던 댓글이면 수정모드 종료
      if(editingCommentBno === commentBno){
        cancleEditComment();
      }

      //목록 재조회
      if(boardBno) await loadComments(boardBno);
      alert("댓글이 삭제되었습니다.");
    }catch{
      alert("네트워크 오류");
    }
  };
  

  return (
  <div style={{ display: "grid", gap: 12 }}>
    <h1>게시글 상세</h1>

    <div>
      <strong>글번호:</strong> {data.boardBno}
    </div>
    <div>
      <strong>제목:</strong> {data.boardTitle}
    </div>
    <div>
      <strong>작성자:</strong> {data.userId}
    </div>
    <div>
      <strong>작성일:</strong> {data.createdAt}
    </div>

    <div style={{ whiteSpace: "pre-wrap", border: "1px solid #ddd", padding: 12 }}>
      {data.boardContent}
    </div>

    <button onClick={() => navigate("/boards")}>목록으로</button>

    {loginId && data.userId === loginId && (
      <>
        <button onClick={() => navigate(`/board/${data.boardBno}/edit`)}>수정</button>
        <button onClick={onDelete}>삭제</button>
      </>
    )}

    <hr />

    <h3>댓글</h3>

    <form onSubmit={onSubmitComment} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
      <textarea
        rows={3}
        value={commentContent}
        onChange={(e) => setCommentContent(e.target.value)}
        placeholder="댓글을 입력하세요"
      />
      <button type="submit">댓글 등록</button>
      {commentMsg && <p>{commentMsg}</p>}
    </form>

    {commentsLoading && <p>댓글 로딩중....</p>}
    {commentsMsg && <p>{commentsMsg}</p>}

    {!commentsLoading && comments.length === 0 && (
      <p style={{ color: "#666" }}>댓글이 없습니다.</p>
    )}

    <div style={{ display: "grid", gap: 10 }}>
      {comments.map((c) => (
        <div key={c.commentBno} style={{ border: "1px solid #eee", padding: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>{c.userId}</strong>
            {c.createdAt && <span style={{ fontSize: 12, color: "#666" }}>{c.createdAt}</span>}
          </div>

          {/* 댓글 수정 모드 */}
          {editingCommentBno === c.commentBno ? (
            <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
              <textarea
                rows={3}
                value={editCommentContent}
                onChange={(e) => setEditCommentContent(e.target.value)}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => submitEditComment(c.commentBno)}>
                  저장
                </button>
                <button type="button" onClick={cancleEditComment}>
                  취소
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 일반 보기 모드 */}
              <div style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>{c.commentContent}</div>

              {/* 본인 댓글일 때만 수정 버튼 */}
              {loginId && loginId === c.userId && (
                <div style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => startEditComment(c.commentBno, c.commentContent)}
                  >
                    댓글 수정
                  </button>
                  <button 
                  type="button"
                  onClick={() => onDeleteComment(c.commentBno)}
                  >
                    댓글 삭제
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  </div>
);

}
