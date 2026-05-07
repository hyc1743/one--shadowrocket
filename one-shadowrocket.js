const StatusTexts = {
  200: "OK",
  201: "Created",
  202: "Accepted",
  204: "No Content",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable"
};

const requestUrl = $request.url;
const requestHeaders = Object.assign({}, $request.headers || {});
delete requestHeaders["Host"];
delete requestHeaders["host"];
delete requestHeaders["Content-Length"];
delete requestHeaders["content-length"];

const requestBody = $request.body;
const requestMethod = $request.method || "GET";

const match = requestUrl.match(/^https?:\/\/([^/?#]+)(\/[^?#]*)?(\?.*)?/);
const workerBase = "https://one-api.zzxu.de/one";
const targetUrl = match
  ? `${workerBase}/${match[1]}${match[2] || ""}${match[3] || ""}`
  : requestUrl;

const options = {
  url: targetUrl,
  headers: requestHeaders,
  timeout: 12
};

function finishResponse(resp, body) {
  const code = resp.status || resp.statusCode || 200;
  const rawHeaders = resp.headers || {};
  const cleanHeaders = {};

  for (const k in rawHeaders) {
    if (!["content-encoding", "content-length", "transfer-encoding"].includes(k.toLowerCase())) {
      cleanHeaders[k] = rawHeaders[k];
    }
  }

  $done({
    status: `HTTP/1.1 ${code} ${StatusTexts[code] || "OK"}`,
    headers: cleanHeaders,
    body: body || ""
  });
}

function failResponse(err) {
  console.log("❌ One Worker 请求失败: " + err);
  $done({
    status: "HTTP/1.1 500 Internal Server Error",
    headers: {
      "content-type": "application/json; charset=utf-8"
    },
    body: JSON.stringify({
      error: "worker request failed",
      reason: String(err)
    })
  });
}

if (requestMethod === "POST") {
  options.body = requestBody || "";
  $httpClient.post(options, function (error, response, data) {
    if (error) {
      failResponse(error);
    } else {
      finishResponse(response, data);
    }
  });
} else if (requestMethod === "PUT") {
  options.body = requestBody || "";
  $httpClient.put(options, function (error, response, data) {
    if (error) {
      failResponse(error);
    } else {
      finishResponse(response, data);
    }
  });
} else if (requestMethod === "DELETE") {
  $httpClient.delete(options, function (error, response, data) {
    if (error) {
      failResponse(error);
    } else {
      finishResponse(response, data);
    }
  });
} else {
  $httpClient.get(options, function (error, response, data) {
    if (error) {
      failResponse(error);
    } else {
      finishResponse(response, data);
    }
  });
}
