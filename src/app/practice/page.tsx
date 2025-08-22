"use client";
import { useEffect, useState } from "react";
type Stats = { attempts: number; avgScore: number; streak: number };

export default function PracticePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="text-center space-y-8">
        <h1 className="text-4xl font-bold text-slate-900">
          PM Interview Practice
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Practice product management interviews with AI-powered feedback. 
          Get realistic questions, timed responses, and expert follow-ups.
        </p>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="p-6 border rounded-xl bg-white shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Quick Start</h3>
            <p className="text-slate-600 mb-4">
              Jump into a 30-minute case interview with AI follow-up questions.
            </p>
            <a 
              href="/case" 
              className="inline-block w-full py-3 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Start Case Interview
            </a>
          </div>
          
          <div className="p-6 border rounded-xl bg-white shadow-sm">
            <h3 className="text-lg font-semibold mb-3">Frameworks</h3>
            <p className="text-slate-600 mb-4">
              Learn essential PM frameworks and methodologies.
            </p>
            <a 
              href="/frameworks" 
              className="inline-block w-full py-3 px-4 border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition"
            >
              View Frameworks
            </a>
          </div>
        </div>
        
        <div className="mt-12 p-6 bg-slate-50 rounded-xl">
          <h3 className="text-lg font-semibold mb-3">Features</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
              <span>Voice input support</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
              <span>AI follow-up questions</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
              <span>Performance tracking</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
