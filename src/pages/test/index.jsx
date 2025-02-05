import { Button } from 'antd'
import { Link, Outlet } from 'umi';

const DocsPage = () => {
  return (
    <div>
      <p>This is umi docs.</p>
      <Button>按钮1111</Button>
      <ul>
        <li>
          <Link to="/">Home</Link>
        </li>
        <li>
          <Link to="/docs">Docs</Link>
        </li>
        <li>
          <a href="https://github.com/umijs/umi">Github</a>
        </li>
      </ul>
    </div>
  );
};

export default DocsPage;
