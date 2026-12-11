export default function NotFound() {
  return (
    <main className='notfound'>
      <meta name='robots' content='noindex, nofollow' />
      <p className='meta'>HTTP 404</p>
      <h1>页面不存在</h1>
      <p className='lede'>
        该地址没有对应的空间或活动，可能已下线、尚未发布，或者链接输入有误。可回到首页重新浏览空间与活动。
      </p>
      <p>
        <a href='/'>返回首页</a>
      </p>
    </main>
  );
}
