import React from 'react'
import Layout from '@theme/Layout'
import CodeBlock from '@theme/CodeBlock'
import Link from '@docusaurus/Link'
import example from '../examples/first-program'

export default function Home() {
  return <Layout title="Declarative UI, written in C" description="Build immediate-mode interfaces with ccompose, Clay, and an optional raylib renderer.">
    <main className="home">
      <header className="home-intro">
        <p className="home-kicker">C11 / Clay / raylib</p>
        <h1>Declarative UI,<br />written in C.</h1>
        <p className="home-description">Compose layouts with familiar C blocks. Let Clay handle the layout and raylib draw the result.</p>
        <nav className="home-actions" aria-label="Start building">
          <Link className="button button--primary" to="/docs/Getting-Started">Get started</Link>
          <Link className="button button--outline button--primary" to="/docs/API-Reference">Explore the API</Link>
        </nav>
      </header>
      <section className="home-example" aria-labelledby="example-title">
        <h2 id="example-title">A window, a column, your first interface.</h2>
        <CodeBlock language="c" title="main.c">{example}</CodeBlock>
      </section>
      <section className="home-next" aria-labelledby="next-title">
        <h2 id="next-title">From the first window to the full layout.</h2>
        <p><Link to="/docs/Layout">Learn the layout primitives</Link>, add <Link to="/docs/Interaction">interaction</Link>, or <Link to="/docs/Web">build for the browser</Link>.</p>
        <p><a href="https://github.com/rizukirr/ccompose">Browse ccompose on GitHub</a>.</p>
      </section>
    </main>
  </Layout>
}
