import { GraphUploader } from "@/components/GraphUploader";
import { Package, Terminal } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-lg">
              <Package size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-100">
                NestJS Graph Visualizer
              </h1>
              <p className="text-sm text-gray-500">
                Visualize your dependency injection graph
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <GraphUploader />

          {/* CLI Instructions */}
          <div className="mt-12 p-6 bg-gray-900 rounded-xl border border-gray-800">
            <div className="flex items-center gap-2 mb-4">
              <Terminal size={20} className="text-emerald-500" />
              <h2 className="text-lg font-semibold text-gray-200">
                Quick Start with CLI
              </h2>
            </div>
            <div className="space-y-4 text-sm text-gray-400">
              <p>
                Use the CLI to connect directly to your running NestJS app:
              </p>
              <pre className="p-4 bg-gray-950 rounded-lg overflow-x-auto text-emerald-400 font-mono text-sm">
                npx nestjs-visualized http://localhost:3000
              </pre>
            </div>
          </div>

          {/* Setup Instructions */}
          <div className="mt-6 p-6 bg-gray-900 rounded-xl border border-gray-800">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">
              Setup (Required)
            </h2>
            <div className="space-y-4 text-sm text-gray-400">
              <p>
                Add the graph endpoint to your NestJS application:
              </p>
              <pre className="p-4 bg-gray-950 rounded-lg overflow-x-auto text-gray-300 font-mono text-xs">
{`// main.ts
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

bootstrap();`}
              </pre>
              <p className="text-gray-500">
                Alternatively, you can export the graph to a JSON file and upload it above:
              </p>
              <pre className="p-4 bg-gray-950 rounded-lg overflow-x-auto text-gray-300 font-mono text-xs">
{`// Export to file instead
import * as fs from 'fs';

await app.init();
const graph = app.get(SerializedGraph);
fs.writeFileSync('graph.json', graph.toString());`}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
