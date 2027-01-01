export default function getIgnoreAttributesFn(ignoreAttributes) {
    if (typeof ignoreAttributes === 'function') {
        return ignoreAttributes
    }
    if (Array.isArray(ignoreAttributes)) {
        return (attrName) => {
            for (const pattern of ignoreAttributes) {
                if (typeof pattern === 'string' && attrName === pattern) {
                    return true
                }
                if (pattern instanceof RegExp) {
                    //test() advances lastIndex on a global or sticky pattern, so the
                    //next name would be matched from where this one ended
                    pattern.lastIndex = 0
                    if (pattern.test(attrName)) {
                        return true
                    }
                }
            }
        }
    }
    return () => false
}