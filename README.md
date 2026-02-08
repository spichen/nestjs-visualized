# NestJS Graph Visualizer

Visualize your NestJS dependency injection graph interactively.

![NestJS Graph Visualizer](https://img.shields.io/badge/NestJS-Graph%20Visualizer-ea2845?style=flat-square&logo=nestjs)

## Features

- **Module Graph View** - See how your modules import each other
- **Class Graph View** - Visualize providers, controllers, and their DI relationships
- **Search & Filter** - Find nodes by name, filter by type
- **Entrypoints Panel** - View HTTP routes with method badges
- **Enhancer Chain** - See guards → interceptors → pipes → filters for each route
- **Init-time Heatmap** - Color-code nodes by initialization time
- **Export to PNG** - Download your graph as an image
- **Live Refresh** - Refresh graph from running app

## Quick Start

### 1. Add the graph endpoint to your NestJS app

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { SerializedGraph } from '@nestjs/core/inspector';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    snapshot: true,  // Enable graph snapshot
  });

  // Expose graph endpoint for the visualizer
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/__nestjs-graph', (req, res) => {
    const graph = app.get(SerializedGraph);
    res.json(JSON.parse(graph.toString()));
  });

  await app.listen(3000);
}

bootstrap();
```

### 2. Run the visualizer

```bash
npx nestjs-visualized http://localhost:3000
```

The visualizer will open in your browser automatically.

## CLI Options

```bash
npx nestjs-visualized <nestjs-app-url> [options]

Options:
  --port, -p <port>    Port for the visualizer (default: 4173)
  --help, -h           Show help
```

### Examples

```bash
# Connect to local NestJS app
npx nestjs-visualized http://localhost:3000

# Use a custom port for the visualizer
npx nestjs-visualized http://localhost:3000 --port 5000

# Connect to a remote app
npx nestjs-visualized https://api.example.com
```

## Manual Usage (Upload JSON)

If you prefer not to expose the graph endpoint, you can export the graph to a file:

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { SerializedGraph } from '@nestjs/core/inspector';
import * as fs from 'fs';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    snapshot: true,
  });

  await app.init();

  // Export graph to file
  const graph = app.get(SerializedGraph);
  fs.writeFileSync('graph.json', graph.toString());

  await app.listen(3000);
}

bootstrap();
```

Then either:
1. Run `npx nestjs-visualized` without arguments and upload the file in the web UI
2. Or visit [nestjs-visualized.vercel.app](https://nestjs-visualized.vercel.app) and upload your `graph.json`

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl/Cmd + F` | Focus search |
| `Escape` | Deselect node / blur search |

## Views

### Module View
Shows your NestJS modules and their import relationships. Useful for understanding your application's architecture at a high level.

### Class View
Shows all providers, controllers, guards, interceptors, pipes, and filters with their dependency injection edges. Useful for debugging DI issues.

## Node Types

| Type | Color | Description |
|------|-------|-------------|
| Module | Green | NestJS modules |
| Provider | Blue | Injectable services |
| Controller | Purple | HTTP controllers |
| Guard | Amber | Route guards |
| Interceptor | Light Blue | Request interceptors |
| Pipe | Teal | Validation pipes |
| Filter | Red | Exception filters |

## Heatmap Mode

Toggle heatmap mode to color nodes by their initialization time:
- **Green** - Fast (<10ms)
- **Yellow** - Medium (10-50ms)
- **Red** - Slow (>50ms)

This helps identify slow-initializing providers that might impact startup time.

## License

MIT
