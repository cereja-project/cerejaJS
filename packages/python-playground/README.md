# Cereja Python Playground (prototype)

A static browser UI and optional JavaScript session API. No React or Python
backend. The browser downloads Pyodide only after execution is requested.

Serve this package and an independently pinned Pyodide distribution over HTTP(S).
For the included demo, serve the distribution at `./pyodide/` next to
`demo.html`. For another static page:

```html
<script type="module" src="/playground/src/element.js"></script>
<cereja-python-playground assets="/assets/pyodide/" code="print(2 + 2)">
</cereja-python-playground>
```

For a custom interface, import `createPythonSession` from the package and pass
a trusted `assets` URL and an `onOutput` callback. Sessions do not share Python
variables. Stop terminates that session and resets its Python state. Ctrl+Enter
(Command+Enter on macOS) runs the editor. Optionally pass a pinned, trusted,
compatible wheel URL as `wheel`. Serve it yourself or use a host with the
appropriate CORS settings. No package is installed by default.

A worker is not a security boundary for the host origin. For untrusted code,
serve the playground in a separate origin without credentials or privileged
APIs; do not serve it from an authenticated app's origin. Interactive package installation, a shell, and full REPL behavior are outside this prototype.
