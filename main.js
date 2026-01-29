LoadData();

// Lấy ID cao nhất hiện tại
async function getMaxId() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let maxId = 0;
        for (const post of posts) {
            let postId = parseInt(post.id);
            if (postId > maxId) maxId = postId;
        }
        return maxId;
    } catch (error) {
        console.log(error);
        return 0;
    }
}

// Tải dữ liệu posts và hiển thị
async function LoadData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let body = document.getElementById('post-body')
        body.innerHTML = "";
        for (const post of posts) {
            body.innerHTML += convertDataToHTML(post);
        }
    } catch (error) {
        console.log(error);
    }
}

// Chuyển dữ liệu post thành HTML
function convertDataToHTML(post) {
    let style = post.isDeleted ? 'style="text-decoration: line-through; color: gray;"' : '';
    let statusText = post.isDeleted ? ' (Đã xoá)' : '';
    return `
        <tr${style}>
        <td>${post.id}</td>
        <td>${post.title}${statusText}</td>
        <td>${post.views}</td>
        <td>
            <input type='submit' value='${post.isDeleted ? 'Khôi phục' : 'Xoá'}' onclick='Delete(${post.id}, ${post.isDeleted})' />
            <input type='submit' value='Bình luận' onclick='LoadComments(${post.id})' />
        </td>
    </tr$>`
}
// Lưu dữ liệu (tạo mới hoặc cập nhật)
async function saveData() {
    let id = document.getElementById("id_txt").value.trim();
    let title = document.getElementById("title_txt").value.trim();
    let view = document.getElementById('views_txt').value.trim();

    // Kiểm tra dữ liệu trống
    if (!title || !view) {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return false;
    }

    // Nếu không có ID, tạo ID mới
    if (!id) {
        let maxId = await getMaxId();
        id = String(maxId + 1);
    }

    let resGET = await fetch('http://localhost:3000/posts/' + id);
    if (resGET.ok) {
        // Cập nhật post có sẵn
        let resPUT = await fetch('http://localhost:3000/posts/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                views: view,
                isDeleted: false
            })
        });
        if (resPUT.ok) {
            alert("Cập nhật thành công!");
            LoadData();
            clearForm();
        }
    } else {
        // Tạo post mới
        let resPOST = await fetch('http://localhost:3000/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: id,
                title: title,
                views: view,
                isDeleted: false
            })
        });
        if (resPOST.ok) {
            alert("Thêm mới thành công!");
            LoadData();
            clearForm();
        }
    }
    return false;
}

// Xoá mềm hoặc khôi phục post
async function Delete(id, isDeleted) {
    let newStatus = !isDeleted;
    let res = await fetch('http://localhost:3000/posts/' + id, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: newStatus
        })
    });
    if (res.ok) {
        let message = newStatus ? "Xoá thành công!" : "Khôi phục thành công!";
        alert(message);
        LoadData();
    }
}

// Xoá bình luận
async function DeleteComment(id) {
    let res = await fetch('http://localhost:3000/comments/' + id, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: true
        })
    });
    if (res.ok) {
        alert("Xoá bình luận thành công!");
        let lastPostId = document.getElementById('post-id-display').innerText;
        LoadComments(lastPostId);
    }
}

// Tải bình luận của post
async function LoadComments(postId) {
    try {
        let res = await fetch('http://localhost:3000/comments?postId=' + postId);
        let comments = await res.json();
        
        let commentsContainer = document.getElementById('comments-container');
        commentsContainer.classList.remove('hidden');
        commentsContainer.innerHTML = '<h3>Bình luận cho Post ID: ' + postId + '</h3>';
        
        document.getElementById('post-id-display').innerText = postId;
        
        if (comments.length === 0) {
            commentsContainer.innerHTML += '<p>Chưa có bình luận</p>';
        } else {
            let commentList = '<ul>';
            for (const comment of comments) {
                if (!comment.isDeleted) {
                    commentList += `<li>
                        <strong>${comment.text}</strong>
                        <button onclick='DeleteComment(${comment.id})'>Xoá</button>
                    </li>`;
                }
            }
            commentList += '</ul>';
            commentsContainer.innerHTML += commentList;
        }
        
        // Hiển thị form thêm bình luận
        commentsContainer.innerHTML += `
            <div>
                <input type='text' id='comment-txt' placeholder='Nhập bình luận mới'>
                <button onclick='SaveComment(${postId})'>Thêm bình luận</button>
            </div>
        `;
    } catch (error) {
        console.log(error);
    }
}

// Lưu bình luận mới
async function SaveComment(postId) {
    let commentText = document.getElementById('comment-txt').value.trim();
    
    if (!commentText) {
        alert("Vui lòng nhập nội dung bình luận!");
        return;
    }
    
    // Lấy ID cao nhất của comments
    let res = await fetch('http://localhost:3000/comments');
    let comments = await res.json();
    let maxId = 0;
    for (const comment of comments) {
        let commentId = parseInt(comment.id);
        if (commentId > maxId) maxId = commentId;
    }
    
    let newCommentId = String(maxId + 1);
    
    let resPOST = await fetch('http://localhost:3000/comments', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: newCommentId,
            text: commentText,
            postId: String(postId),
            isDeleted: false
        })
    });
    
    if (resPOST.ok) {
        alert("Thêm bình luận thành công!");
        LoadComments(postId);
    }
}

// Xóa form
function clearForm() {
    document.getElementById("id_txt").value = "";
    document.getElementById("title_txt").value = "";
    document.getElementById('views_txt').value = "";
}