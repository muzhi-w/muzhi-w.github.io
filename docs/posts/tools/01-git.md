---
title: 从零把代码推送到 GitHub/Gitee：创建仓库、配置 SSH、push、clone 和同步
date: 2026-05-17 17:23:00 +0800
categories:
  - Git
  - 工具
tags:
  - git
  - github
  - gitee
  - ssh
  - vscode
description: 系统记录如何把本地或服务器上的代码推送到 GitHub/Gitee 私有仓库，并在多台机器之间同步。
prev: false
next: false
---

# 从零把代码推送到 GitHub/Gitee：创建仓库、配置 SSH、push、clone 和同步

## 前言

这篇文章想解决一个很常见的问题：

> 我已经在本地电脑或 SSH 服务器上写了一份代码，想把它放到 GitHub 或 Gitee 上保存起来，并且以后可以在不同电脑、服务器之间同步。

一开始我以为这只是一个 `git push` 的问题，后来发现新手真正容易卡住的地方其实更多：

- GitHub/Gitee 仓库应该怎么创建？
- 创建仓库时要不要勾选 README、`.gitignore`、License？
- `git config user.name` 和 `user.email` 到底有什么用？
- SSH key 是什么？为什么私有仓库必须配置它？
- `main` 和 `master` 有什么区别？
- 为什么 `git push -u origin master` 会报错？
- 第一次连接 Gitee/GitHub 时为什么提示 `Are you sure you want to continue connecting`？
- 为什么会出现 `Permission denied (publickey)`？
- 服务器已经能 push 了，为什么本地电脑 clone 私有仓库还需要重新配置？

所以我把这篇文章分成两部分：

1. 先系统介绍从零把代码推到 GitHub/Gitee 的完整流程。
2. 再记录我自己把 SSH 服务器上的 ns-3 代码推到 Gitee 的实际处理过程。

---

## 第一部分：通用流程

这一部分不依赖我的具体项目。只要你有一份代码，不管它在本地电脑还是 SSH 服务器上，都可以按这个流程来。

### 1. 先理解整体关系

很多人一开始会把 VS Code、Git、GitHub/Gitee 混在一起。其实它们分工不同：

```text
VS Code：写代码、看文件、打开终端、显示 Git 状态
Git：在当前机器上管理代码版本
GitHub/Gitee：保存远程仓库，方便备份和多台机器同步
SSH key：证明当前机器有权限访问你的远程私有仓库
```

完整流程大概是：

```text
本地电脑或服务器上的代码目录
        ↓
git init，把普通目录变成 Git 仓库
        ↓
git add / git commit，保存一次本地版本
        ↓
在 GitHub/Gitee 创建远程仓库
        ↓
配置 SSH key，让当前机器有权限访问远程仓库
        ↓
git remote add origin，绑定远程仓库地址
        ↓
git push，把代码推送到 GitHub/Gitee
        ↓
另一台机器 git clone / git pull，同步代码
```

---

### 2. 准备工作

在开始之前，需要准备几样东西：

```text
1. 一个 GitHub 或 Gitee 账号
2. 当前机器已经安装 Git
3. 一个需要上传的代码目录
4. 一个终端：PowerShell、Git Bash、Linux shell 或 VS Code 终端都可以
```

检查 Git 是否安装：

```bash
git --version
```

如果能看到类似下面的输出，说明 Git 已经可用：

```bash
git version 2.53.0
```

---

### 3. 创建 GitHub/Gitee 远程仓库

远程仓库就是放在 GitHub 或 Gitee 上的代码仓库。

#### 在 GitHub 创建仓库

大致步骤是：

```text
1. 登录 GitHub
2. 点击右上角的 + 号
3. 选择 New repository
4. 填写 Repository name
5. 选择 Public 或 Private
6. 点击 Create repository
```

如果你已经在本地或服务器上有代码，建议创建空仓库：

```text
不要勾选 Add a README file
不要勾选 Add .gitignore
不要勾选 Choose a license
```

这样远程仓库是空的，第一次 push 会更简单。

创建完成后，复制 SSH 地址，格式类似：

```bash
git@github.com:你的用户名/你的仓库名.git
```

#### 在 Gitee 创建仓库

大致步骤是：

```text
1. 登录 Gitee
2. 点击右上角 + 号或“新建仓库”
3. 填写仓库名称
4. 选择开源或私有
5. 创建仓库
```

同样，如果你本地或服务器已经有代码，建议先创建空仓库。

创建完成后，复制 SSH 地址，格式类似：

```bash
git@gitee.com:你的用户名/你的仓库名.git
```

如果远程仓库已经初始化了 README，也不是不能用，只是第一次推送前可能需要先执行：

```bash
git pull --rebase origin main
```

新手为了减少问题，第一次最好创建空仓库。

---

### 4. 配置 Git 用户名和邮箱

在当前机器上执行：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

例如：

```bash
git config --global user.name "muzhi"
git config --global user.email "your-email@example.com"
```

查看配置：

```bash
git config --global --list
```

正常应该能看到：

```bash
user.name=muzhi
user.email=your-email@example.com
```

这里要注意：

```text
user.name：显示在 commit 作者信息里
user.email：也会写入 commit 作者信息，GitHub/Gitee 会用它关联账号
```

这个邮箱不是登录密码，也不是 SSH 认证。真正决定你能不能 push 私有仓库的是 SSH key 或访问令牌。

---

### 5. 把代码目录变成 Git 仓库

进入你的代码目录：

```bash
cd 你的代码目录
```

如果它还不是 Git 仓库，执行：

```bash
git init
```

然后查看状态：

```bash
git status
```

把文件加入暂存区：

```bash
git add .
```

提交一次：

```bash
git commit -m "first commit"
```

查看当前分支：

```bash
git branch
```

现在很多新仓库默认分支叫 `main`，老一些的仓库可能叫 `master`。后面 push 的时候要用你本地真实存在的分支名。

如果想统一改成 `main`，可以执行：

```bash
git branch -M main
```

---

### 6. 配置 SSH key

如果你准备用 SSH 地址访问远程仓库，比如：

```bash
git@gitee.com:用户名/仓库名.git
git@github.com:用户名/仓库名.git
```

就需要给当前机器配置 SSH key。

先检查当前机器有没有 SSH key：

```bash
ls -al ~/.ssh
```

如果看到类似：

```bash
id_ed25519
id_ed25519.pub
```

说明已经有一对 SSH key。

其中：

```text
id_ed25519：私钥，不能泄露
id_ed25519.pub：公钥，可以添加到 GitHub/Gitee
```

如果没有，就生成一个：

```bash
ssh-keygen -t ed25519 -C "你的邮箱"
```

一路回车即可。

查看公钥：

```bash
cat ~/.ssh/id_ed25519.pub
```

复制输出的整行内容，注意复制的是 `.pub` 公钥，不是私钥。

---

### 7. 把 SSH 公钥添加到 GitHub/Gitee

#### 添加到 GitHub

大致路径是：

```text
头像 → Settings → SSH and GPG keys → New SSH key
```

填写：

```text
Title：给这台机器起一个名字，比如 my-laptop 或 my-server
Key：粘贴 id_ed25519.pub 的整行内容
```

测试连接：

```bash
ssh -T git@github.com
```

#### 添加到 Gitee

大致路径是：

```text
头像 → 设置 → 安全设置 → SSH 公钥
```

填写：

```text
标题：给这台机器起一个名字
公钥：粘贴 id_ed25519.pub 的整行内容
```

测试连接：

```bash
ssh -T git@gitee.com
```

第一次连接时，可能会看到：

```text
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

这不是报错，而是 SSH 第一次连接这个远程主机时，询问你是否信任它。确认域名没写错后，输入：

```bash
yes
```

然后回车。

---

### 8. 绑定远程仓库地址

回到你的代码目录，添加远程仓库：

```bash
git remote add origin 你的SSH仓库地址
```

GitHub 示例：

```bash
git remote add origin git@github.com:your-name/your-repo.git
```

Gitee 示例：

```bash
git remote add origin git@gitee.com:your-name/your-repo.git
```

查看是否添加成功：

```bash
git remote -v
```

如果看到类似：

```bash
origin  git@gitee.com:your-name/your-repo.git (fetch)
origin  git@gitee.com:your-name/your-repo.git (push)
```

说明远程仓库已经绑定成功。

如果之前已经添加过 `origin`，可能会报：

```bash
error: remote origin already exists.
```

可以先查看：

```bash
git remote -v
```

如果地址错了，可以修改：

```bash
git remote set-url origin 新的SSH仓库地址
```

---

### 9. 第一次推送代码

先确认当前分支：

```bash
git branch
```

如果当前分支是 `main`，第一次推送：

```bash
git push -u origin main
```

如果当前分支是 `master`，第一次推送：

```bash
git push -u origin master
```

这里的 `-u` 是设置上游分支。设置之后，以后只需要：

```bash
git push
```

如果你执行：

```bash
git push -u origin master
```

却看到：

```bash
error: src refspec master does not match any
```

常见原因有两个：

```text
1. 本地分支不叫 master，而叫 main
2. 本地还没有任何 commit
```

解决方式是：

```bash
git branch
git log --oneline -5
```

先确认分支和提交是否存在，再推送正确的分支。

---

### 10. 另一台机器如何拉取代码

这里有一个很重要的原则：

> 哪台机器要访问 GitHub/Gitee 私有仓库，就要在哪台机器上配置 Git 和 SSH key。

比如：

```text
服务器能 push，不代表本地电脑一定能 clone
本地电脑能 clone，也不代表另一台服务器一定能 pull
```

每台机器都有自己的 SSH key。不要把一台机器的私钥复制到另一台机器上。

在另一台机器上：

```bash
git --version
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
ssh-keygen -t ed25519 -C "你的邮箱"
cat ~/.ssh/id_ed25519.pub
```

然后把这台机器的公钥添加到 GitHub/Gitee。

测试通过后，选择一个目录 clone：

```bash
git clone git@gitee.com:your-name/your-repo.git
```

或：

```bash
git clone git@github.com:your-name/your-repo.git
```

进入项目：

```bash
cd your-repo
git status
```

如果看到：

```bash
nothing to commit, working tree clean
```

说明代码已经成功拉取。

---

### 11. 日常同步流程

以后日常工作可以记住两组命令。

当前机器修改了代码，要上传：

```bash
git status
git add .
git commit -m "说明这次修改了什么"
git push
```

另一台机器要同步最新代码：

```bash
git pull origin main
```

如果你的分支是 `master`，就用：

```bash
git pull origin master
```

---

### 12. 常见问题汇总

#### `Permission denied (publickey)`

意思是当前机器没有通过 SSH 认证。

常见原因：

```text
1. 当前机器没有生成 SSH key
2. 公钥没有添加到 GitHub/Gitee
3. 公钥添加到了错误的账号
4. 当前账号没有这个私有仓库的权限
5. remote 地址写错了
```

检查方式：

```bash
cat ~/.ssh/id_ed25519.pub
git remote -v
ssh -T git@gitee.com
ssh -T git@github.com
```

#### `src refspec master does not match any`

常见原因：

```text
1. 本地分支叫 main，不叫 master
2. 还没有执行 git commit
```

检查方式：

```bash
git branch
git log --oneline -5
```

#### `remote origin already exists`

说明当前仓库已经有一个叫 `origin` 的远程地址。

查看：

```bash
git remote -v
```

修改：

```bash
git remote set-url origin 新地址
```

#### VS Code 里文件是绿色，并显示 `U`

`U` 一般表示：

```text
Untracked
```

也就是新文件还没有被 Git 跟踪。

如果要加入版本管理：

```bash
git add .
git commit -m "add files"
```

#### 不要把编译产物和密钥上传

很多项目会生成临时文件、编译产物或密钥文件，例如：

```text
build/
*.o
*.so
*.log
.env
*.pem
*.key
```

这些通常不应该进入 Git 仓库。可以写 `.gitignore`：

```text
*.tr
build/*
.waf*
.lock-waf*
.vscode/*

analyze/raw_basic/*
mix/output/*
mix/*_flow.txt
config/*_flow.txt
analysis/figures/*.pdf
**/*.pyc
.vscode
__pycache__
```

---

## 第二部分：我的实际处理过程

下面是我这次真实遇到的问题和处理过程。

### 1. 我的实际环境

我的代码在 SSH 服务器上，路径大概是：

```bash
~/ns3_workspace/ns-allinone-3.19
```

我的 Gitee 私有仓库地址是：

```bash
git@gitee.com:wang1112232/ns3-new.git
```

我的本地分支是：

```bash
main
```

一开始我是在服务器终端里操作的。

---

### 2. 检查 Git 全局配置

我先执行：

```bash
git config --global --list
```

当时输出是：

```bash
http.sslverify=true
http.version=HTTP/1.1
http.postbuffer=524288000
```

这说明服务器上的 Git 只有 HTTP 相关配置，还没有配置提交用的用户名和邮箱。

所以我补充配置：

```bash
git config --global user.name "muzhi"
git config --global user.email "你的Gitee绑定邮箱"
```

再次查看：

```bash
git config --global --list
```

正常应该能看到：

```bash
user.name=muzhi
user.email=你的Gitee绑定邮箱
```

这里的邮箱会写进 commit 记录，但它不是 SSH 认证。真正决定能不能 push 的还是 SSH key。

---

### 3. 添加 Gitee 远程仓库

在 ns-3 代码目录中，我添加了远程仓库：

```bash
git remote add origin git@gitee.com:wang1112232/ns3-new.git
```

然后查看：

```bash
git remote -v
```

输出类似：

```bash
origin  git@gitee.com:wang1112232/ns3-new.git (fetch)
origin  git@gitee.com:wang1112232/ns3-new.git (push)
```

说明远程仓库地址已经添加成功。

---

### 4. 第一次 push 遇到 `master` 分支错误

我一开始执行的是：

```bash
git push -u origin master
```

结果报错：

```bash
error: src refspec master does not match any
error: failed to push some refs to 'gitee.com:wang1112232/ns3-new.git'
```

这个错误的意思是：

> 本地没有叫 `master` 的分支，或者本地还没有 commit。

于是我检查状态：

```bash
git status
```

输出：

```bash
On branch main
nothing to commit, working tree clean
```

查看分支：

```bash
git branch
```

输出：

```bash
* main
```

查看最近提交：

```bash
git log --oneline -5
```

输出：

```bash
fcee922 (HEAD -> main) first commit
```

这说明我本地分支叫 `main`，不是 `master`。

所以正确命令是：

```bash
git push -u origin main
```

---

### 5. 第一次连接 Gitee 的提示

执行：

```bash
git push -u origin main
```

后出现：

```bash
The authenticity of host 'gitee.com (180.76.199.13)' can't be established.
ED25519 key fingerprint is SHA256:+ULzij2u99B9eWYFTw1Q4ErYG/aepHLbu96PAUCoV88.
This key is not known by any other names
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

这不是错误。

这是因为当前服务器第一次通过 SSH 连接 Gitee，所以系统会询问是否信任 `gitee.com`。确认地址没写错后，输入：

```bash
yes
```

之后会看到类似：

```bash
Warning: Permanently added 'gitee.com' (ED25519) to the list of known hosts.
```

这表示 Gitee 已经被加入：

```bash
~/.ssh/known_hosts
```

以后这台服务器再次连接 Gitee，就不会重复询问。

---

### 6. 遇到 `Permission denied (publickey)`

输入 `yes` 之后，我又遇到了新的错误：

```bash
git@gitee.com: Permission denied (publickey).
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.
```

核心错误是：

```bash
Permission denied (publickey)
```

意思是：

> Gitee 没有识别这台服务器的 SSH 公钥，所以拒绝访问。

虽然我已经有 Gitee 仓库地址，但是这台服务器还没有权限访问这个私有仓库。

---

### 7. 解决服务器 SSH 公钥问题

我先检查服务器上有没有 SSH key：

```bash
ls -al ~/.ssh
```

如果没有，就生成：

```bash
ssh-keygen -t ed25519 -C "你的Gitee绑定邮箱"
```

生成后查看公钥：

```bash
cat ~/.ssh/id_ed25519.pub
```

复制输出的整行内容。

注意：

```text
id_ed25519.pub 是公钥，可以复制到 Gitee
id_ed25519 是私钥，不能泄露
```

然后进入 Gitee：

```text
头像 → 设置 → 安全设置 → SSH 公钥
```

添加：

```text
标题：optiplex7070
公钥：粘贴刚才 id_ed25519.pub 的整行内容
```

回到服务器测试：

```bash
ssh -T git@gitee.com
```

如果出现欢迎信息，说明服务器已经可以访问 Gitee。

---

### 8. 成功 push 到 Gitee

SSH 配置成功后，重新执行：

```bash
git push -u origin main
```

这次就可以把服务器上的代码推送到 Gitee 私有仓库。

以后服务器上修改代码，只需要：

```bash
git add .
git commit -m "说明这次修改了什么"
git push
```

例如：

```bash
git add .
git commit -m "modify rdma driver"
git push
```

---

### 9. 本地电脑拉取私有仓库

服务器能 push 之后，我又想在本地电脑拉取这份私有仓库代码。

这里最重要的一点是：

> 服务器配置过 SSH key，只代表服务器能访问 Gitee。本地电脑也要配置自己的 SSH key。

不要把服务器私钥复制到本地电脑。正确做法是：

```text
本地电脑自己生成 SSH key
把本地电脑的公钥添加到 Gitee
```

在本地电脑执行：

```bash
git --version
git config --global user.name "muzhi"
git config --global user.email "你的Gitee绑定邮箱"
ssh-keygen -t ed25519 -C "你的Gitee绑定邮箱"
cat ~/.ssh/id_ed25519.pub
```

把本地电脑的公钥添加到 Gitee 后，测试：

```bash
ssh -T git@gitee.com
```

然后 clone：

```bash
cd D:
mkdir code
cd code
git clone git@gitee.com:wang1112232/ns3-new.git
```

成功后会生成：

```bash
D:\code\ns3-new
```

进入项目：

```bash
cd ns3-new
git status
```

如果看到：

```bash
On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean
```

说明本地电脑已经成功拉取私有仓库代码。

---

### 10. VS Code 里绿色 `U` 文件的含义

在 VS Code 里，我发现有些文件是绿色的，右边还有一个：

```text
U
```

例如：

```text
rdma-driver.cc    U
rdma-driver.h     U
```

这个 `U` 的意思是：

```text
Untracked
```

也就是：

> 这些文件是新文件，还没有被 Git 跟踪。

如果希望它们进入版本控制，需要执行：

```bash
git add .
git commit -m "add rdma files"
git push
```

也可以只添加特定文件：

```bash
git add ns-3.19/src/point-to-point/model/rdma-*
git commit -m "add rdma model files"
git push
```

如果 VS Code 显示绿色，但 `git status --short` 没有输出，可能是：

```text
1. VS Code 没有刷新
2. 终端所在目录不是 VS Code 显示的 Git 仓库
3. 项目里有嵌套 Git 仓库
```

可以检查：

```bash
pwd
git rev-parse --show-toplevel
find ~/ns3_workspace/ns-allinone-3.19 -name .git -type d
```

---

### 11. 我以后准备采用的同步流程

如果我在本地电脑修改代码：

```text
本地电脑修改代码
        ↓
git add .
git commit
git push
        ↓
代码上传到 Gitee
        ↓
SSH 服务器 git pull
        ↓
服务器编译和运行 ns-3
```

本地电脑执行：

```bash
git add .
git commit -m "modify code on local pc"
git push
```

服务器执行：

```bash
cd ~/ns3_workspace/ns-allinone-3.19
git pull origin main
```

如果我在服务器修改代码：

```text
SSH 服务器修改代码
        ↓
git add .
git commit
git push
        ↓
代码上传到 Gitee
        ↓
本地电脑 git pull
```

服务器执行：

```bash
git add .
git commit -m "modify code on server"
git push
```

本地电脑执行：

```bash
cd D:\code\ns3-new
git pull origin main
```

---

## 最终总结

这次我完成了从 0 到 1 的 Git/Gitee 工作流：

```text
SSH 服务器上的 ns-3 代码
        ↓
Git 本地仓库
        ↓
Gitee 私有仓库
        ↓
本地电脑 clone
        ↓
以后本地和服务器都可以同步代码
```

最关键的经验是：

```text
1. 先创建远程空仓库，再绑定 remote，流程更简单
2. Git 用户名和邮箱用于 commit 作者信息，不等于 SSH 权限
3. 私有仓库要配置 SSH key
4. 每台机器都要配置自己的 SSH key
5. push 时要确认本地分支到底叫 main 还是 master
6. 私钥不能泄露，只能复制 .pub 公钥
7. 编译产物、密钥、token 不应该上传到 Git 仓库
```

以后我的日常操作会变成：

```bash
git status
git add .
git commit -m "说明这次修改"
git push
```

另一台机器同步代码时：

```bash
git pull origin main
```

这就是我第一次完整使用 Git、Gitee、VS Code 和 SSH 服务器管理代码的记录。
