import { PageLoadingState } from '../feedback/PageLoadingState'

export function PageFallback() {
  return <PageLoadingState label="Loading page…" bordered={false} />
}
