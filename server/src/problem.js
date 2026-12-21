import { STATUS_CODES } from 'node:http'

export function sendProblem(res, status, detail) {
    return res.status(status).json({
        status: status,
        title: STATUS_CODES[status],
        detail: detail
    })
}
