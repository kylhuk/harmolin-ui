import { Message } from "../types";
import ReactMarkdown from "react-markdown";
import { User, Bot } from "lucide-react";
import { motion } from "motion/react";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div 
        className={`flex items-center justify-center w-10 h-10 rounded-full shrink-0 ${
          isUser ? 'bg-blue-600 text-white' : 'bg-zinc-800 text-purple-400'
        }`}
      >
        {isUser ? <User size={20} /> : <Bot size={20} />}
      </div>
      
      <div 
        className={`max-w-[80%] rounded-2xl px-5 py-3.5 ${
          isUser 
            ? 'bg-blue-600 text-white rounded-tr-sm' 
            : 'bg-white border border-gray-200 text-gray-900 rounded-tl-sm shadow-sm'
        } ${message.isError ? 'bg-red-50 text-red-600 border-red-200' : ''}`}
      >
        <div className={`markdown-body flex flex-col gap-2 ${isUser ? 'text-white' : ''}`}>
          <ReactMarkdown
            components={{
              p: ({node, ...props}) => <p className="leading-relaxed m-0" {...props} />,
              em: ({node, ...props}) => <em className="italic opacity-90" {...props} />,
              strong: ({node, ...props}) => <strong className="font-semibold" {...props} />,
              a: ({node, ...props}) => <a className="underline underline-offset-2 opacity-90 hover:opacity-100" {...props} />,
              code: ({node, inline, className, children, ...props}: any) => {
                return (
                  <code 
                    className={`${inline ? 'px-1.5 py-0.5 rounded-md text-sm bg-black/10' : 'block p-3 bg-zinc-900 text-zinc-100 rounded-lg text-sm overflow-x-auto'} ${className || ''}`}
                    {...props}
                  >
                    {children}
                  </code>
                )
              },
              ul: ({node, ...props}) => <ul className="list-disc leading-relaxed ml-4 my-2" {...props} />,
              ol: ({node, ...props}) => <ol className="list-decimal leading-relaxed ml-4 my-2" {...props} />,
              li: ({node, ...props}) => <li className="mb-1" {...props} />,
              h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-4 mb-2" {...props} />,
              h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-4 mb-2" {...props} />,
              h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-3 mb-2" {...props} />,
              h4: ({node, ...props}) => <h4 className="text-base font-bold mt-3 mb-2" {...props} />,
              blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 pl-4 py-1 my-2 italic text-gray-700" {...props} />,
            }}
          >
            {message.text}
          </ReactMarkdown>
        </div>
      </div>
    </motion.div>
  );
}
