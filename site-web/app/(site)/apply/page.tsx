import type { Metadata } from 'next';
import { getPublishedSpaces } from '@/lib/mocks/content';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildMetadata({
  title: '入会申请',
  description:
    '在线提交入会申请，填写企业与联系人信息，经审核后开通会员空间平台的会员权限。',
  path: '/apply',
});

export default function ApplyPage() {
  const spaces = getPublishedSpaces();

  return (
    <div className='page'>
      <h1>入会申请</h1>
      <p className='lede'>
        填写企业与联系人信息后提交，运营团队在两个工作日内完成初审。表单当前为前端演示版本，提交接口按 README 中的对接点接入。
      </p>
      <form className='inquiry' aria-label='入会申请表单'>
        <label>
          企业名称
          <input name='company' type='text' autoComplete='organization' />
        </label>
        <label>
          联系人
          <input name='contact' type='text' autoComplete='name' />
        </label>
        <label>
          联系邮箱
          <input name='email' type='email' autoComplete='email' />
        </label>
        <label>
          意向空间
          <select name='space' defaultValue=''>
            <option value=''>暂不确定</option>
            {spaces.map((space) => (
              <option key={space.slug} value={space.slug}>
                {space.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          需求说明
          <textarea name='note' rows={4} />
        </label>
        <button type='button'>提交申请</button>
      </form>
    </div>
  );
}
