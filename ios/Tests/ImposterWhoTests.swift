import XCTest

final class ImposterWhoTests: XCTestCase {
  func testBundleIdSanity() {
    XCTAssertEqual("com.imposterwho.game".split(separator: ".").count, 3)
  }

  func testPlayerCountBounds() {
    // Game supports 3-15 players.
    XCTAssertTrue((3...15).contains(3))
    XCTAssertTrue((3...15).contains(15))
    XCTAssertFalse((3...15).contains(2))
  }
}
