# 《景》三维附录源码

`huichang/`：附录十三《会昌出走：三维路线图》。静态HTML/CSS/JavaScript与MapLibre程序自包含；卫星影像、高程和字形仍从联网服务载入。数据来源及局限见附录正文和场景中的说明，保留供应商署名。

运行 `python3 工具/build_site.py`，生成器会将含有`index.html`的子目录复制到`docs/interactive/`。请修改本目录源码，不直接编辑生成的副本。

在本目录通过静态HTTP服务预览；不要用file://直接打开ES模块场景。没有接入ChatGPT登录、私有预览链接或密钥。
