const API = "http://localhost:5000";

async function loadProfile() {

    const username =
        document.getElementById("profileUsername").value;

    const res =
        await fetch(`${API}/profile/${username}`);

    const user =
        await res.json();

    document.getElementById("profile").innerHTML = `
        <div class="post">
            <h3>${user.username}</h3>
            <p>${user.bio || "No bio available"}</p>
            <p>Followers: ${user.followers.length}</p>
            <p>Following: ${user.following.length}</p>
        </div>
    `;
}

async function createPost() {

    const user = document.getElementById("username").value;
    const content = document.getElementById("content").value;

    await fetch(`${API}/post`, {
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            user,
            content
        })
    });

    document.getElementById("content").value = "";

    loadPosts();
}

async function likePost(id){

    await fetch(`${API}/like/${id}`,{
        method:"POST"
    });

    loadPosts();
}

async function addComment(id){

    const commentInput =
        document.getElementById(`comment-${id}`);

    const text = commentInput.value;

    await fetch(`${API}/comment/${id}`,{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body:JSON.stringify({
            user:"Guest",
            text:text
        })
    });

    loadPosts();
}

async function followUser() {

    const follower =
        document.getElementById("follower").value;

    const following =
        document.getElementById("following").value;

    const response = await fetch(
        `${API}/follow`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                follower,
                following
            })
        }
    );

    const data = await response.json();

    alert(data.message);
}
async function loadPosts(){

    const res = await fetch(`${API}/posts`);
    const posts = await res.json();

    let html = "";

    for(let post of posts){

        let commentsHtml = "";

        try{
            const cRes =
                await fetch(`${API}/comments/${post.id}`);

            const comments =
                await cRes.json();

            comments.forEach(comment=>{
                commentsHtml += `
                <p>
                    <b>${comment.user}</b>:
                    ${comment.text}
                </p>`;
            });

        }catch(err){}

        html += `
        <div class="post">

            <h3>${post.user}</h3>

            <p>${post.content}</p>

            <div class="actions">

                <button
                    class="like-btn"
                    onclick="likePost(${post.id})">
                    ❤️ ${post.likes}
                </button>

            </div>

            <div class="comment-box">

                <input
                    id="comment-${post.id}"
                    placeholder="Write comment">

                <button
                    class="comment-btn"
                    onclick="addComment(${post.id})">
                    Comment
                </button>

            </div>

            <div class="comments">
                ${commentsHtml}
            </div>

        </div>
        `;
    }

    document.getElementById("posts").innerHTML = html;
}

loadPosts();