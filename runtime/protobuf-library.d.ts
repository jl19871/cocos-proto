/**
 * protobuf.js TypeScript definitions for global mode
 */

/// <reference types="protobufjs" />

declare namespace protobuf {
  export import Reader = protobufjs.Reader;
  export import Writer = protobufjs.Writer;
  export import util = protobufjs.util;
  export import roots = protobufjs.roots;
  export import Type = protobufjs.Type;
  export import Field = protobufjs.Field;
  export import Message = protobufjs.Message;
  export import Enum = protobufjs.Enum;
  export import Service = protobufjs.Service;
  export import Method = protobufjs.Method;
  export import Root = protobufjs.Root;
  export import Namespace = protobufjs.Namespace;
  export import Long = protobufjs.Long;
}

declare global {
  interface Window {
    protobuf: typeof protobufjs;
  }

  const protobuf: typeof protobufjs;
}

export as namespace protobuf;
export = protobufjs;
